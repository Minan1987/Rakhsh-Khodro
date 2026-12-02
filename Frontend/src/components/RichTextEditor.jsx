import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

const RichTextEditor = ({
  value,
  onChange,
  onUploadImage,
  mediaBaseUrl = "",
  defaultImageAlt = "",
}) => {
  const editorRef = useRef(null);
  const selectionRef = useRef(null);
  const imageInputRef = useRef(null);

  const [uploadingImage, setUploadingImage] = useState(false);
  const [editorError, setEditorError] = useState("");
  const [sourceMode, setSourceMode] = useState(false);

  const toDisplayHtml = (html) => {
    if (!html || !mediaBaseUrl) {
      return html || "";
    }

    return html.replace(
      /src=(["'])\/uploads\//gi,
      `src=$1${mediaBaseUrl}/uploads/`
    );
  };

  const toStoredHtml = (html) => {
    if (!html || !mediaBaseUrl) {
      return html || "";
    }

    return html
      .split(`${mediaBaseUrl}/uploads/`)
      .join("/uploads/");
  };

  const displayValue = useMemo(
    () => toDisplayHtml(value || ""),
    [value, mediaBaseUrl]
  );

  useEffect(() => {
    if (sourceMode || !editorRef.current) {
      return;
    }

    if (editorRef.current.innerHTML !== displayValue) {
      editorRef.current.innerHTML = displayValue;
    }
  }, [displayValue, sourceMode]);

  const emitChange = () => {
    const html = editorRef.current?.innerHTML || "";
    onChange(toStoredHtml(html));
  };

  const saveSelection = () => {
    const selection = window.getSelection();

    if (!selection || selection.rangeCount === 0) {
      return;
    }

    const range = selection.getRangeAt(0);

    if (
      editorRef.current?.contains(
        range.commonAncestorContainer
      )
    ) {
      selectionRef.current = range.cloneRange();
    }
  };

  const restoreSelection = () => {
    editorRef.current?.focus();

    const range = selectionRef.current;
    if (!range) return;

    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
  };

  const execute = (command, commandValue = null) => {
    restoreSelection();
    document.execCommand(command, false, commandValue);
    emitChange();
    saveSelection();
  };

  const addLink = () => {
    const url = window.prompt("آدرس لینک را وارد کنید:");
    if (!url) return;

    execute("createLink", url.trim());
  };

  const triggerImageUpload = () => {
    saveSelection();
    imageInputRef.current?.click();
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file || !onUploadImage) {
      return;
    }

    try {
      setEditorError("");
      setUploadingImage(true);

      const storedUrl = await onUploadImage(file);

      if (!storedUrl) {
        throw new Error("آدرس تصویر از سرور دریافت نشد.");
      }

      const displayUrl =
        storedUrl.startsWith("/uploads/") && mediaBaseUrl
          ? `${mediaBaseUrl}${storedUrl}`
          : storedUrl;

      const safeAlt = escapeHtml(
        defaultImageAlt.trim() ||
          file.name
            .replace(/\.[^.]+$/, "")
            .replace(/[-_]+/g, " ")
      );

      restoreSelection();

      document.execCommand(
        "insertHTML",
        false,
        `
          <figure style="margin:24px 0;">
            <img
              src="${escapeAttribute(displayUrl)}"
              alt="${safeAlt}"
              style="display:block;width:100%;max-width:100%;height:auto;border-radius:18px;"
            />
          </figure>
          <p><br></p>
        `
      );

      emitChange();
      saveSelection();
    } catch (err) {
      setEditorError(
        err?.message || "آپلود تصویر انجام نشد."
      );
    } finally {
      setUploadingImage(false);
    }
  };

  const wordCount = useMemo(() => {
    const text = (value || "")
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    return text
      ? text.split(" ").filter(Boolean).length
      : 0;
  }, [value]);

  const toggleSourceMode = () => {
    if (sourceMode) {
      setSourceMode(false);
      return;
    }

    emitChange();
    setSourceMode(true);
  };

  return (
    <div className="overflow-hidden rounded-[22px] border border-white/[0.08] bg-black/25">
      <div className="flex flex-wrap items-center gap-1 border-b border-white/[0.07] bg-white/[0.025] p-2">
        <Tool onClick={() => execute("undo")}>↶</Tool>
        <Tool onClick={() => execute("redo")}>↷</Tool>

        <Divider />

        <Tool onClick={() => execute("formatBlock", "p")}>متن</Tool>
        <Tool onClick={() => execute("formatBlock", "h2")}>H2</Tool>
        <Tool onClick={() => execute("formatBlock", "h3")}>H3</Tool>

        <Divider />

        <Tool onClick={() => execute("bold")}>Bold</Tool>
        <Tool onClick={() => execute("italic")}>Italic</Tool>
        <Tool onClick={() => execute("underline")}>U</Tool>

        <Divider />

        <Tool onClick={() => execute("insertUnorderedList")}>• لیست</Tool>
        <Tool onClick={() => execute("insertOrderedList")}>1. لیست</Tool>
        <Tool onClick={() => execute("formatBlock", "blockquote")}>نقل‌قول</Tool>

        <Divider />

        <Tool onClick={addLink}>لینک</Tool>
        <Tool
          onClick={triggerImageUpload}
          disabled={uploadingImage}
        >
          {uploadingImage ? "در حال آپلود..." : "آپلود تصویر"}
        </Tool>

        <Divider />

        <Tool onClick={() => execute("justifyRight")}>راست</Tool>
        <Tool onClick={() => execute("justifyCenter")}>وسط</Tool>
        <Tool onClick={() => execute("removeFormat")}>پاک‌سازی</Tool>

        <div className="mr-auto flex items-center gap-2">
          <span className="px-2 text-[10px] text-white/25">
            {wordCount.toLocaleString("fa-IR")} کلمه
          </span>

          <Tool active={sourceMode} onClick={toggleSourceMode}>
            HTML
          </Tool>
        </div>

        <input
          ref={imageInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handleImageUpload}
        />
      </div>

      {editorError && (
        <div className="border-b border-red-500/15 bg-red-500/[0.06] px-4 py-2.5 text-xs text-red-300">
          {editorError}
        </div>
      )}

      {sourceMode ? (
        <textarea
          dir="ltr"
          value={value || ""}
          onChange={(event) => onChange(event.target.value)}
          className="min-h-[460px] w-full resize-y bg-transparent px-5 py-5 font-mono text-xs leading-7 text-white/70 outline-none"
          spellCheck={false}
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          data-placeholder="متن مقاله را اینجا بنویسید..."
          onInput={emitChange}
          onKeyUp={saveSelection}
          onMouseUp={saveSelection}
          onBlur={saveSelection}
          className="
            min-h-[460px] px-5 py-5 text-sm leading-8 text-white/75 outline-none
            empty:before:pointer-events-none empty:before:text-white/20 empty:before:content-[attr(data-placeholder)]
            [&_a]:text-blue-300 [&_a]:underline
            [&_blockquote]:my-5 [&_blockquote]:rounded-r-xl [&_blockquote]:border-r-2 [&_blockquote]:border-white/20 [&_blockquote]:bg-white/[0.025] [&_blockquote]:px-4 [&_blockquote]:py-3 [&_blockquote]:text-white/55
            [&_figure]:my-6
            [&_h2]:mb-3 [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:leading-8
            [&_h3]:mb-2 [&_h3]:mt-6 [&_h3]:text-lg [&_h3]:font-semibold
            [&_img]:my-2 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-2xl
            [&_li]:mr-5 [&_ol]:list-decimal [&_p]:my-3 [&_ul]:list-disc
          "
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] px-4 py-3 text-[10px] leading-5 text-white/20">
        <span>
          H1 از عنوان مقاله ساخته می‌شود؛ داخل متن از H2 و H3 استفاده کن.
        </span>
        <span>
          تصاویر مستقیم روی سرور بلاگ آپلود می‌شوند.
        </span>
      </div>
    </div>
  );
};

const Tool = ({
  children,
  onClick,
  active = false,
  disabled = false,
}) => (
  <button
    type="button"
    disabled={disabled}
    onMouseDown={(event) => {
      event.preventDefault();
      if (!disabled) onClick();
    }}
    className={`
      rounded-xl px-3 py-2 text-[11px] transition
      disabled:cursor-not-allowed disabled:opacity-40
      ${
        active
          ? "bg-white text-black"
          : "text-white/45 hover:bg-white/[0.06] hover:text-white/80"
      }
    `}
  >
    {children}
  </button>
);

const Divider = () => (
  <span
    aria-hidden="true"
    className="mx-1 h-5 w-px bg-white/[0.08]"
  />
);

const escapeHtml = (value) =>
  String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const escapeAttribute = escapeHtml;

export default RichTextEditor;
