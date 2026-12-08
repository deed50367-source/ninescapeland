import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";
import { Button } from "@/components/ui/button";
import { Toggle } from "@/components/ui/toggle";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  Bold,
  Italic,
  Strikethrough,
  List,
  ListOrdered,
  Quote,
  Undo,
  Redo,
  Image as ImageIcon,
  Link as LinkIcon,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Heading1,
  Heading2,
  Heading3,
  Code,
  Minus,
  Code2,
  Eye,
  FileCode,
  FileText,
} from "lucide-react";
import { useState, useRef, useCallback } from "react";
import GalleryPicker from "./GalleryPicker";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { marked } from "marked";

interface RichTextEditorProps {
  content: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

// Detect if text is likely Markdown
const isMarkdown = (text: string): boolean => {
  const mdPatterns = [
    /^#{1,6}\s/m,           // headings
    /\*\*[^*]+\*\*/,        // bold
    /\*[^*]+\*/,            // italic
    /^\s*[-*+]\s/m,         // unordered list
    /^\s*\d+\.\s/m,         // ordered list
    /\[.+\]\(.+\)/,         // links
    /!\[.*\]\(.+\)/,        // images
    /^>\s/m,                // blockquote
    /```[\s\S]*```/,        // code blocks
    /^---$/m,               // horizontal rule
  ];
  const matches = mdPatterns.filter(p => p.test(text)).length;
  return matches >= 2;
};

// Detect if text is likely HTML
const isHTML = (text: string): boolean => {
  return /<\/?(?:h[1-6]|p|div|ul|ol|li|a|img|strong|em|blockquote|br|hr|table|tr|td|th|span|section|article)[^>]*>/i.test(text);
};

type SourceMode = "wysiwyg" | "html" | "markdown";

const RichTextEditor = ({ content, onChange, placeholder = "Start writing..." }: RichTextEditorProps) => {
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [pendingImageUrl, setPendingImageUrl] = useState<string | null>(null);
  const [imageAlt, setImageAlt] = useState("");
  const [sourceMode, setSourceMode] = useState<SourceMode>("wysiwyg");
  const [sourceCode, setSourceCode] = useState("");

  // Use a ref to store initial content so it doesn't cause editor re-creation
  const initialContent = useRef(content);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Image.configure({
        HTMLAttributes: {
          class: "max-w-full h-auto rounded-lg",
        },
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-primary underline",
        },
      }),
      Placeholder.configure({
        placeholder,
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
    ],
    content: initialContent.current,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: "prose prose-sm sm:prose max-w-none min-h-[300px] p-4 focus:outline-none",
      },
    },
  });

  const switchToSource = useCallback((mode: "html" | "markdown") => {
    if (!editor) return;
    if (mode === "html") {
      setSourceCode(editor.getHTML());
    } else {
      // Show current HTML but user can paste MD here
      setSourceCode("");
    }
    setSourceMode(mode);
  }, [editor]);

  const applySourceCode = useCallback(() => {
    if (!editor) return;
    const text = sourceCode.trim();
    if (!text) {
      setSourceMode("wysiwyg");
      return;
    }

    let html = text;
    if (sourceMode === "markdown" || (sourceMode === "html" && isMarkdown(text) && !isHTML(text))) {
      // Convert Markdown to HTML
      html = marked.parse(text, { async: false }) as string;
    }

    editor.commands.setContent(html);
    onChange(editor.getHTML());
    setSourceMode("wysiwyg");
    setSourceCode("");
  }, [editor, sourceCode, sourceMode, onChange]);

  if (!editor) {
    return null;
  }

  const handleSelectImage = (url: string) => {
    setPendingImageUrl(url);
    setImageAlt("");
    setIsGalleryOpen(false);
  };

  const handleConfirmImage = () => {
    if (pendingImageUrl) {
      const altText = imageAlt.trim() || "Blog image";
      editor.chain().focus().setImage({ src: pendingImageUrl, alt: altText }).run();
      setPendingImageUrl(null);
      setImageAlt("");
    }
  };

  const handleCancelImage = () => {
    setPendingImageUrl(null);
    setImageAlt("");
  };

  const handleAddLink = () => {
    const url = window.prompt("Enter URL:");
    if (url) {
      editor.chain().focus().setLink({ href: url }).run();
    }
  };

  return (
    <div className="border rounded-lg overflow-hidden bg-background">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 p-2 border-b bg-muted/30">
        {sourceMode === "wysiwyg" ? (
          <>
            {/* Text formatting */}
            <Toggle size="sm" pressed={editor.isActive("bold")} onPressedChange={() => editor.chain().focus().toggleBold().run()}>
              <Bold className="w-4 h-4" />
            </Toggle>
            <Toggle size="sm" pressed={editor.isActive("italic")} onPressedChange={() => editor.chain().focus().toggleItalic().run()}>
              <Italic className="w-4 h-4" />
            </Toggle>
            <Toggle size="sm" pressed={editor.isActive("strike")} onPressedChange={() => editor.chain().focus().toggleStrike().run()}>
              <Strikethrough className="w-4 h-4" />
            </Toggle>
            <Toggle size="sm" pressed={editor.isActive("code")} onPressedChange={() => editor.chain().focus().toggleCode().run()}>
              <Code className="w-4 h-4" />
            </Toggle>

            <Separator orientation="vertical" className="h-6 mx-1" />

            {/* Headings */}
            <Toggle size="sm" pressed={editor.isActive("heading", { level: 1 })} onPressedChange={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}>
              <Heading1 className="w-4 h-4" />
            </Toggle>
            <Toggle size="sm" pressed={editor.isActive("heading", { level: 2 })} onPressedChange={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
              <Heading2 className="w-4 h-4" />
            </Toggle>
            <Toggle size="sm" pressed={editor.isActive("heading", { level: 3 })} onPressedChange={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
              <Heading3 className="w-4 h-4" />
            </Toggle>

            <Separator orientation="vertical" className="h-6 mx-1" />

            {/* Alignment */}
            <Toggle size="sm" pressed={editor.isActive({ textAlign: "left" })} onPressedChange={() => editor.chain().focus().setTextAlign("left").run()}>
              <AlignLeft className="w-4 h-4" />
            </Toggle>
            <Toggle size="sm" pressed={editor.isActive({ textAlign: "center" })} onPressedChange={() => editor.chain().focus().setTextAlign("center").run()}>
              <AlignCenter className="w-4 h-4" />
            </Toggle>
            <Toggle size="sm" pressed={editor.isActive({ textAlign: "right" })} onPressedChange={() => editor.chain().focus().setTextAlign("right").run()}>
              <AlignRight className="w-4 h-4" />
            </Toggle>

            <Separator orientation="vertical" className="h-6 mx-1" />

            {/* Lists */}
            <Toggle size="sm" pressed={editor.isActive("bulletList")} onPressedChange={() => editor.chain().focus().toggleBulletList().run()}>
              <List className="w-4 h-4" />
            </Toggle>
            <Toggle size="sm" pressed={editor.isActive("orderedList")} onPressedChange={() => editor.chain().focus().toggleOrderedList().run()}>
              <ListOrdered className="w-4 h-4" />
            </Toggle>
            <Toggle size="sm" pressed={editor.isActive("blockquote")} onPressedChange={() => editor.chain().focus().toggleBlockquote().run()}>
              <Quote className="w-4 h-4" />
            </Toggle>

            <Separator orientation="vertical" className="h-6 mx-1" />

            {/* Media */}
            <Button type="button" variant="ghost" size="sm" onClick={() => setIsGalleryOpen(true)}>
              <ImageIcon className="w-4 h-4" />
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={handleAddLink}>
              <LinkIcon className="w-4 h-4" />
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().setHorizontalRule().run()}>
              <Minus className="w-4 h-4" />
            </Button>

            <Separator orientation="vertical" className="h-6 mx-1" />

            {/* History */}
            <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()}>
              <Undo className="w-4 h-4" />
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()}>
              <Redo className="w-4 h-4" />
            </Button>

            <Separator orientation="vertical" className="h-6 mx-1" />

            {/* Source mode toggles */}
            <Button type="button" variant="ghost" size="sm" onClick={() => switchToSource("html")} title="HTML source mode">
              <FileCode className="w-4 h-4" />
              <span className="ml-1 text-xs hidden sm:inline">HTML</span>
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => switchToSource("markdown")} title="Markdown mode">
              <FileText className="w-4 h-4" />
              <span className="ml-1 text-xs hidden sm:inline">MD</span>
            </Button>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Code2 className="w-4 h-4" />
              {sourceMode === "html" ? "HTML source mode" : "Markdown mode"}
              <span className="text-xs">— Paste content and click Apply; headings convert to SEO format</span>
            </div>
            <div className="ml-auto flex gap-1">
              <Button type="button" variant="outline" size="sm" onClick={() => { setSourceMode("wysiwyg"); setSourceCode(""); }}>
                Cancel
              </Button>
              <Button type="button" size="sm" onClick={applySourceCode}>
                <Eye className="w-4 h-4 mr-1" />
                Apply to editor
              </Button>
            </div>
          </>
        )}
      </div>

      {/* Editor / Source */}
      {sourceMode === "wysiwyg" ? (
        <EditorContent editor={editor} />
      ) : (
        <Textarea
          value={sourceCode}
          onChange={(e) => setSourceCode(e.target.value)}
          placeholder={
            sourceMode === "html"
              ? "Paste HTML here, e.g.:\n<h2>Title</h2>\n<p>Body...</p>"
              : "Paste Markdown here, e.g.:\n## Heading\n\nBody text...\n\n- Item 1\n- Item 2"
          }
          className="min-h-[300px] rounded-none border-0 font-mono text-sm resize-y focus-visible:ring-0 focus-visible:ring-offset-0"
        />
      )}

      {/* Gallery Picker */}
      <GalleryPicker
        open={isGalleryOpen}
        onOpenChange={setIsGalleryOpen}
        onSelect={handleSelectImage}
      />

      {/* Alt Text Dialog */}
      <Dialog open={!!pendingImageUrl} onOpenChange={(open) => !open && handleCancelImage()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add image description (Alt Text)</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {pendingImageUrl && (
              <img 
                src={pendingImageUrl} 
                alt="Preview" 
                className="w-full h-32 object-cover rounded-lg"
              />
            )}
            <div className="space-y-2">
              <Label htmlFor="alt-text">Image description (for SEO and accessibility)</Label>
              <Input
                id="alt-text"
                value={imageAlt}
                onChange={(e) => setImageAlt(e.target.value)}
                placeholder="e.g. Children playing in a trampoline park"
                autoFocus
              />
              <p className="text-xs text-muted-foreground">
                Briefly describe the image for search engines and screen readers
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleCancelImage}>
              Cancel
            </Button>
            <Button onClick={handleConfirmImage}>
              Insert image
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default RichTextEditor;
