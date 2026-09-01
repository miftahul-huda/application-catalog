const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { protect, internalOnly } = require('../middleware/auth');
const { getGroups, getGroup, createGroup, updateGroup, duplicateGroup, deleteGroup } = require('../controllers/app-group.controller');
const { Application, ApplicationRelationship, Deployment, DeploymentEnvironment } = require('../models');

router.get('/', protect, internalOnly, getGroups);
router.get('/:id', protect, internalOnly, getGroup);
router.post('/', protect, internalOnly, createGroup);
router.put('/:id', protect, internalOnly, updateGroup);
router.delete('/:id', protect, internalOnly, deleteGroup);
router.post('/:id/duplicate', protect, internalOnly, duplicateGroup);

// Add document to group
router.post('/:id/documents', protect, internalOnly, async (req, res) => {
  try {
    const { ApplicationGroup } = require('../models');
    const group = await ApplicationGroup.findByPk(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });
    const docs = [...(group.documents || []), req.body];
    await group.update({ documents: docs });
    res.status(201).json(group);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Remove document from group by index
router.delete('/:id/documents/:index', protect, internalOnly, async (req, res) => {
  try {
    const { ApplicationGroup } = require('../models');
    const group = await ApplicationGroup.findByPk(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });
    const docs = [...(group.documents || [])];
    const idx = parseInt(req.params.index);
    if (isNaN(idx) || idx < 0 || idx >= docs.length) return res.status(400).json({ message: 'Invalid index' });
    docs.splice(idx, 1);
    await group.update({ documents: docs });
    res.json(group);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET all application/external-system relationships owned by apps in this group,
// optionally scoped to deployments of a given environment.
router.get('/:id/relationships', protect, internalOnly, async (req, res) => {
  const { environmentId } = req.query;

  try {
    const apps = await Application.findAll({ where: { groupId: req.params.id }, attributes: ['id'] });
    const appIds = apps.map(a => a.id);
    if (appIds.length === 0) return res.json([]);

    const where = { applicationId: { [Op.in]: appIds } };
    if (environmentId) {
      where[Op.or] = [
        { '$deployment.environmentId$': environmentId },
        { '$relatedDeployment.environmentId$': environmentId }
      ];
    }

    const relationships = await ApplicationRelationship.findAll({
      where,
      include: [
        { model: Application, attributes: ['id', 'name', 'groupId'] },
        { model: Application, as: 'relatedApplication', attributes: ['id', 'name', 'groupId'] },
        {
          model: Deployment, as: 'deployment', attributes: ['id', 'title', 'environmentId'],
          include: [{ model: DeploymentEnvironment, as: 'environmentData', attributes: ['id', 'name'] }]
        },
        {
          model: Deployment, as: 'relatedDeployment', attributes: ['id', 'title', 'environmentId'],
          include: [{ model: DeploymentEnvironment, as: 'environmentData', attributes: ['id', 'name'] }]
        }
      ],
      order: [['createdAt', 'ASC']]
    });
    res.json(relationships);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
