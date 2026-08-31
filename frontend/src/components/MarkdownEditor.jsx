import { useEffect, useRef, useState, useCallback } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import { Table, TableRow, TableHeader, TableCell } from '@tiptap/extension-table';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import { Markdown } from 'tiptap-markdown';
import {
  Bold as BoldIcon, Italic as ItalicIcon, Underline as UnderlineIcon, Strikethrough,
  Code as CodeIcon, Code2, Heading1, Heading2, Heading3, List as ListIcon, ListOrdered,
  ListChecks, Quote, Link2, Image as ImageIcon, Table as TableIcon, Minus, Undo2, Redo2,
  Eye, FileCode2,
} from 'lucide-react';
import { toMarkdown } from '../utils/htmlToMarkdown';
import './MarkdownEditor.css';

function ToolbarButton({ onClick, active, disabled, title, children }) {
  return (
    <button
      type="button"
      className={`md-tb-btn ${active ? 'active' : ''}`}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      disabled={disabled}
      title={title}
    >
      {children}
    </button>
  );
}

function Toolbar({ editor, mode, onToggleMode }) {
  const setLink = () => {
    const prev = editor.getAttributes('link').href;
    const url = window.prompt('Masukkan URL link:', prev || 'https://');
    if (url === null) return;
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };

  const addImage = () => {
    const url = window.prompt('Masukkan URL gambar:');
    if (!url) return;
    editor.chain().focus().setImage({ src: url }).run();
  };

  return (
    <div className="md-toolbar">
      {mode === 'wysiwyg' && editor ? (
        <>
          <div className="md-toolbar-group">
            <ToolbarButton title="Undo" onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()}><Undo2 size={15} /></ToolbarButton>
            <ToolbarButton title="Redo" onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()}><Redo2 size={15} /></ToolbarButton>
          </div>
          <div className="md-toolbar-divider" />
          <div className="md-toolbar-group">
            <ToolbarButton title="Heading 1" active={editor.isActive('heading', { level: 1 })} onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}><Heading1 size={15} /></ToolbarButton>
            <ToolbarButton title="Heading 2" active={editor.isActive('heading', { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}><Heading2 size={15} /></ToolbarButton>
            <ToolbarButton title="Heading 3" active={editor.isActive('heading', { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}><Heading3 size={15} /></ToolbarButton>
          </div>
          <div className="md-toolbar-divider" />
          <div className="md-toolbar-group">
            <ToolbarButton title="Bold" active={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()}><BoldIcon size={15} /></ToolbarButton>
            <ToolbarButton title="Italic" active={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()}><ItalicIcon size={15} /></ToolbarButton>
            <ToolbarButton title="Underline" active={editor.isActive('underline')} onClick={() => editor.chain().focus().toggleUnderline().run()}><UnderlineIcon size={15} /></ToolbarButton>
            <ToolbarButton title="Strikethrough" active={editor.isActive('strike')} onClick={() => editor.chain().focus().toggleStrike().run()}><Strikethrough size={15} /></ToolbarButton>
            <ToolbarButton title="Inline code" active={editor.isActive('code')} onClick={() => editor.chain().focus().toggleCode().run()}><CodeIcon size={15} /></ToolbarButton>
          </div>
          <div className="md-toolbar-divider" />
          <div className="md-toolbar-group">
            <ToolbarButton title="Bullet list" active={editor.isActive('bulletList')} onClick={() => editor.chain().focus().toggleBulletList().run()}><ListIcon size={15} /></ToolbarButton>
            <ToolbarButton title="Ordered list" active={editor.isActive('orderedList')} onClick={() => editor.chain().focus().toggleOrderedList().run()}><ListOrdered size={15} /></ToolbarButton>
            <ToolbarButton title="Checklist" active={editor.isActive('taskList')} onClick={() => editor.chain().focus().toggleTaskList().run()}><ListChecks size={15} /></ToolbarButton>
            <ToolbarButton title="Quote" active={editor.isActive('blockquote')} onClick={() => editor.chain().focus().toggleBlockquote().run()}><Quote size={15} /></ToolbarButton>
            <ToolbarButton title="Code block" active={editor.isActive('codeBlock')} onClick={() => editor.chain().focus().toggleCodeBlock().run()}><Code2 size={15} /></ToolbarButton>
          </div>
          <div className="md-toolbar-divider" />
          <div className="md-toolbar-group">
            <ToolbarButton title="Link" active={editor.isActive('link')} onClick={setLink}><Link2 size={15} /></ToolbarButton>
            <ToolbarButton title="Sisipkan gambar" onClick={addImage}><ImageIcon size={15} /></ToolbarButton>
            <ToolbarButton title="Sisipkan tabel" onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}><TableIcon size={15} /></ToolbarButton>
            <ToolbarButton title="Garis horizontal" onClick={() => editor.chain().focus().setHorizontalRule().run()}><Minus size={15} /></ToolbarButton>
          </div>
        </>
      ) : (
        <span className="md-toolbar-hint">Mode Source — tulis Markdown langsung</span>
      )}
      <div className="md-toolbar-spacer" />
      <ToolbarButton title={mode === 'wysiwyg' ? 'Edit source Markdown' : 'Kembali ke tampilan visual'} onClick={onToggleMode}>
        {mode === 'wysiwyg' ? <FileCode2 size={15} /> : <Eye size={15} />}
        <span style={{ marginLeft: 4, fontSize: '0.75rem' }}>{mode === 'wysiwyg' ? 'Source' : 'Visual'}</span>
      </ToolbarButton>
    </div>
  );
}

export default function MarkdownEditor({ value, onChange, height = 220, placeholder }) {
  const [mode, setMode] = useState('wysiwyg');
  const lastEmitted = useRef(value);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        link: { openOnClick: false, autolink: true },
        heading: { levels: [1, 2, 3] },
      }),
      Image,
      Placeholder.configure({ placeholder: placeholder || 'Tulis di sini...' }),
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
      TaskList,
      TaskItem.configure({ nested: true }),
      Markdown.configure({
        html: false,
        breaks: true,
        linkify: true,
        transformPastedText: true,
        transformCopiedText: true,
      }),
    ],
    content: toMarkdown(value) || '',
    onUpdate: ({ editor: ed }) => {
      const md = ed.storage.markdown.getMarkdown();
      lastEmitted.current = md;
      onChange(md);
    },
  });

  // Keep the editor in sync when `value` changes from outside (e.g. mermaid diagram insert).
  useEffect(() => {
    if (!editor || mode !== 'wysiwyg') return;
    if (value === lastEmitted.current) return;
    const markdown = toMarkdown(value) || '';
    lastEmitted.current = markdown;
    editor.commands.setContent(markdown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, editor]);

  const toggleMode = useCallback(() => {
    if (!editor) return;
    if (mode === 'wysiwyg') {
      setMode('source');
    } else {
      const markdown = toMarkdown(value) || '';
      lastEmitted.current = markdown;
      editor.commands.setContent(markdown);
      setMode('wysiwyg');
    }
  }, [editor, mode, value]);

  return (
    <div className="app-md-editor-wrap">
      <Toolbar editor={editor} mode={mode} onToggleMode={toggleMode} />
      {mode === 'wysiwyg' ? (
        <EditorContent editor={editor} className="md-editor-content" style={{ minHeight: height }} />
      ) : (
        <textarea
          className="md-editor-source"
          style={{ minHeight: height }}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  );
}
