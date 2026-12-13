import {forwardRef, useImperativeHandle, useRef, useEffect} from "react";
import {useEditor, EditorContent, useEditorState} from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import {TextStyle, FontSize} from "@tiptap/extension-text-style";
import {Color} from "@tiptap/extension-color";
import Placeholder from "@tiptap/extension-placeholder";

export type RichTextEditorHandle = {
    insertText: (text: string) => void;
    clear: () => void;
    focus: () => void;

    toggleBold: () => void;
    toggleItalic: () => void;
    toggleUnderline: () => void;
    toggleStrike: () => void;

    setFontSize: (size: string) => void;
    unsetFontSize: () => void;

    setColor: (color: string) => void;
    unsetColor: () => void;

    toggleBulletList: () => void;
    toggleOrderedList: () => void;

    isActive: (name: string) => boolean;
};

type RichTextEditorProps = {
    placeholder: string;
    onChange: (html: string, text: string) => void;
    onEnter: () => void;
    setEditorState?: (state: {
        isBold: boolean;
        isItalic: boolean;
        isUnderline: boolean;
        isStrike: boolean;
        fontSize?: string;
        color?: string;
        isBulletList: boolean;
        isOrderedList: boolean;
    }) => void;
    setShowRichText: React.Dispatch<React.SetStateAction<boolean>>;
};

const RichTextEditor = forwardRef<RichTextEditorHandle, RichTextEditorProps>(({placeholder, onChange, onEnter, setEditorState, setShowRichText}, ref) => {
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
            FontSize,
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
                // xử lý khi bấm tổ hợp phím thì sẽ hieern thị hộp richText
                if ((event.ctrlKey || event.metaKey) && ["b", "i", "u"].includes(event.key.toLowerCase())) {
                    setShowRichText(true);
                }

                // kiểm tra nếu như đang ở dạng danh sách
                const inList = _view.state.selection.$from.node(-1)?.type.name === "listItem";

                // xử lý shift + enter thì nó sẽ xuoonggs dòng
                if (event.key === "Enter" && !event.shiftKey && !event.isComposing && !inList) {
                    event.preventDefault();
                    onEnterRef.current();
                    return true;
                }

                return false;
            }
        }
    });

    // ở đây casi useEditorState sẽ nhận vaof cái editor và  lắng nghe thay đổi
    // khi editor có sự thay đổi nó sẽ cập nhật lại các selector
    // lúc này editorState đã thay dđổi neen bên react sẽ render lại component
    const editorState = useEditorState({
        editor,
        selector: ({editor}) => ({
            isBold: editor.isActive("bold"),
            isItalic: editor.isActive("italic"),
            isUnderline: editor.isActive("underline"),
            isStrike: editor.isActive("strike"),
            fontSize: editor.getAttributes("textStyle").fontSize as string | undefined,
            color: editor.getAttributes("textStyle").color as string | undefined,
            isBulletList: editor.isActive("bulletList"),
            isOrderedList: editor.isActive("orderedList"),
        }),
    });

    //dđây là cái sẽ cập nhật bên cha sau khi editorState thay đổi
    useEffect(() => {
        if (!editorState) return;
        setEditorState?.(editorState);
    }, [editorState, setEditorState]);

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

        // ----------- xử lý gạch ngang giữa chữ
        toggleStrike: () => {
            editor?.chain().focus().toggleStrike().run();
        },

        setFontSize: (size) => {
            editor?.chain().focus().setFontSize(size).run();
        },

        unsetFontSize: () => {
            editor?.chain().focus().unsetFontSize().run();
        },

        // ---------- xử lý tô màu
        setColor: (color) => {
            editor?.chain().focus().setColor(color).run();
        },

        unsetColor: () => {
            editor?.chain().focus().unsetColor().run();
        },

        // --------- xử lý danh sách bullet
        toggleBulletList: () => {
            editor?.chain().focus().toggleBulletList().run();
        },

        // --------- xử lý danh sách có thứ tự
        toggleOrderedList: () => {
            editor?.chain().focus().toggleOrderedList().run();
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
