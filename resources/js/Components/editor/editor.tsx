import ReactQuill, { Quill } from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import ImageCompressModule from "quill-image-compress";
import { useMemo } from "react";
import { Controller } from "react-hook-form";

// quill-image-compress ships a UMD bundle. Depending on the bundler's CJS
// interop, the default import can be the constructor itself or the module
// exports object ({ default, imageCompressor }). Resolve the actual class so
// Quill can `new` it.
const ImageCompress =
    (ImageCompressModule as any)?.default ??
    (ImageCompressModule as any)?.imageCompressor ??
    ImageCompressModule;

Quill.register("modules/imageCompress", ImageCompress);

interface EditorProps {
    placeholder?: string;
    control?: any;
    name?: string;
    value?: string;
    defaultValue?: string;
    onChange?: (value: string) => void;
    className?: string;
}

const Editor = ({
    placeholder = "",
    control,
    name,
    value,
    defaultValue = "",
    onChange,
    className = "mb-16",
}: EditorProps) => {
    const modules = useMemo(
        () => ({
            toolbar: [
                [{ header: [1, 2, 3, 4, 5, 6, false] }],

                ["bold", "italic", "underline", "blockquote"],
                [
                    { list: "ordered" },
                    { list: "bullet" },
                    { indent: "-1" },
                    { indent: "+1" },
                ],
                [{ align: "center" }, { align: "right" }, { align: "justify" }],
                ["link", "image"],
            ],
            imageCompress: {
                compress: true,
                quality: 0.8,
                maxWidth: 800,
                maxHeight: 800,
            },
        }),
        [],
    );

    const formats = [
        "header",
        "bold",
        "italic",
        "underline",
        "strike",
        "blockquote",
        "list",
        "indent",
        "link",
        "image",
        "color",
        "align",
    ];

    const quillProps = {
        placeholder,
        style: { height: "200px" },
        modules,
        formats,
        theme: "snow",
    };

    if (control && name) {
        return (
            <div className={className}>
                <Controller
                    name={name}
                    control={control}
                    defaultValue={defaultValue}
                    render={({ field: { onChange, value } }) => (
                        <ReactQuill
                            {...quillProps}
                            value={value || ""}
                            onChange={onChange}
                        />
                    )}
                />
            </div>
        );
    }

    return (
        <div className={className}>
            <ReactQuill
                {...quillProps}
                value={value ?? defaultValue}
                onChange={onChange}
            />
        </div>
    );
};

export default Editor;
