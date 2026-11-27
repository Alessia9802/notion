import Placeholder from '@tiptap/extension-placeholder';
import TaskItem from '@tiptap/extension-task-item';
import TaskList from '@tiptap/extension-task-list';
import { EditorContent, useEditor, type Editor, type JSONContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useEffect, useRef } from 'react';
import { SlashCommand } from './slash-command';

interface BlockEditorProps {
    content: JSONContent | null;
    onChange: (content: JSONContent) => void;
    onReady?: (editor: Editor) => void;
}

export function BlockEditor({ content, onChange, onReady }: BlockEditorProps) {
    const onChangeRef = useRef(onChange);
    onChangeRef.current = onChange;

    const editor = useEditor({
        extensions: [
            StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
            TaskList,
            TaskItem.configure({ nested: true }),
            Placeholder.configure({
                placeholder: ({ node }) =>
                    node.type.name === 'heading' ? `Titolo ${node.attrs.level}` : "Scrivi qualcosa, oppure digita '/' per i comandi…",
            }),
            SlashCommand,
        ],
        content: content ?? undefined,
        editorProps: {
            attributes: { class: 'notion-editor focus:outline-none' },
        },
        onUpdate: ({ editor }) => onChangeRef.current(editor.getJSON()),
    });

    useEffect(() => {
        if (editor) onReady?.(editor);
    }, [editor, onReady]);

    return <EditorContent editor={editor} />;
}
