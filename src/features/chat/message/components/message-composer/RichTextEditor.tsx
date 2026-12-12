import {forwardRef, useImperativeHandle, useRef} from "react";
import {useEditor, EditorContent} from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import {TextStyle} from "@tiptap/extension-text-style";
import {Color} from "@tiptap/extension-color";
import Placeholder from "@tiptap/extension-placeholder";

export type RichTextEditorHandle = {
    insertText: (text: string) => void;
    clear: () => void;
    focus: () => void;

    toggleBold: () => void;
    toggleItalic: () => void;
    toggleUnderline: () => void;
    setColor: (color: string) => void;
    unsetColor: () => void;

    isActive: (name: string) => boolean;
};

type RichTextEditorProps = {
    placeholder: string;
    onChange: (html: string, text: string) => void;
    onEnter: () => void;
};


const RichTextEditor = forwardRef<RichTextEditorHandle, RichTextEditorProps>(({placeholder, onChange, onEnter}, ref) => {
    const placeholderRef = useRef(placeholder);
    const onChangeRef = useRef(onChange);
    const onEnterRef = useRef(onEnter);

    placeholderRef.current = placeholder;
    onChangeRef.current = onChange;
    onEnterRef.current = onEnter;

    const editor = useEditor({
        // các loại rich text hoox trợ
        extensions: [
            StarterKit,
            Underline,
            TextStyle,
            Color.configure({
                types: ["textStyle"]
            }),
            // chỉ là dành cho placeolder
            Placeholder.configure({
                placeholder: () => placeholderRef.current,
            })
        ],

        content: "",

        onUpdate: ({editor}) => {
            const html = editor.getHTML();
            const text = editor.getText();

            onChangeRef.current(html, text);
        },

        editorProps: {
            attributes: {
                class: "message-input",
            },

            handleKeyDown: (_view, event) => {
                // xử lý shift + enter thì nó sẽ xuoonggs dòng
                if (
                    event.key === "Enter" &&
                    !event.shiftKey &&
                    !event.isComposing
                ) {
                    event.preventDefault();
                    onEnterRef.current();
                    return true;
                }

                return false;
            }
        }
    });

    // Những thao tác component cha (những component lấy ra xài) yêu cầu editor thực hiện
    useImperativeHandle(ref, () => ({
        // thêm text vào
        insertText: (text) => {
            editor?.chain().focus().insertContent(text).run();
        },

        // xóa toàn bộ nooij dung
        clear: () => {
            editor?.commands.clearContent();
        },

        // focus này để kiểu khi bật hay thao tác với các dạng bật focus thì nó sẽ
        // đưa con trỏ chuột về phần đang nhập
        focus: () => {
            editor?.commands.focus();
        },

        // ----------- xử lý in đậm
        toggleBold: () => {
            editor?.chain().focus().toggleBold().run();
        },

        // ----------- xử lys in nghiêng
        toggleItalic: () => {
            editor?.chain().focus().toggleItalic().run();
        },

        // -------------- xử lý gạch chân
        toggleUnderline: () => {
            editor?.chain().focus().toggleUnderline().run();
        },

        // ---------- xử lý tô màu
        setColor: (color) => {
            editor?.chain().focus().setColor(color).run();
        },

        unsetColor: () => {
            editor?.chain().focus().unsetColor().run();
        },

        isActive: (name) => {
            return editor?.isActive(name) ?? false;
        }
    }), [editor]);

    if (!editor) return null;

    return (
        <EditorContent editor={editor} className="rich-editor__content"/>
    );
});

export default RichTextEditor;
