"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";

type Stage = "idle" | "preview" | "processing" | "done" | "error";

export default function Home() {
  const [stage, setStage] = useState<Stage>("idle");
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string>("");
  const [resultUrl, setResultUrl] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;
    setOriginalFile(file);
    setOriginalUrl(URL.createObjectURL(file));
    setStage("preview");
    setErrorMsg("");
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".jpg", ".jpeg", ".png", ".webp"] },
    maxSize: 10 * 1024 * 1024,
    multiple: false,
  });

  const handleRemoveBg = async () => {
    if (!originalFile) return;
    setStage("processing");

    try {
      const formData = new FormData();
      formData.append("image_file", originalFile);

      const workerUrl = process.env.NEXT_PUBLIC_WORKER_URL || "/api/remove-bg";
      const res = await fetch(workerUrl, { method: "POST", body: formData });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "处理失败，请重试");
      }

      const blob = await res.blob();
      setResultUrl(URL.createObjectURL(blob));
      setStage("done");
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "处理失败，请重试");
      setStage("error");
    }
  };

  const handleDownload = () => {
    if (!resultUrl || !originalFile) return;
    const a = document.createElement("a");
    a.href = resultUrl;
    a.download = `removed-bg-${originalFile.name.replace(/\.[^.]+$/, "")}.png`;
    a.click();
  };

  const handleReset = () => {
    if (originalUrl) URL.revokeObjectURL(originalUrl);
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    setOriginalFile(null);
    setOriginalUrl("");
    setResultUrl("");
    setErrorMsg("");
    setStage("idle");
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex flex-col">
      {/* Header */}
      <header className="py-8 text-center">
        <h1 className="text-4xl font-bold text-slate-800 mb-2">
          🖼️ Background Remover
        </h1>
        <p className="text-slate-500 text-lg">
          一键去除图片背景，免费、快速、隐私安全
        </p>
      </header>

      {/* Main */}
      <div className="flex-1 flex items-start justify-center px-4 pb-16">
        <div className="w-full max-w-3xl">

          {/* Idle: Upload Zone */}
          {stage === "idle" && (
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-2xl p-16 text-center cursor-pointer transition-all
                ${isDragActive
                  ? "border-blue-400 bg-blue-50"
                  : "border-slate-300 bg-white hover:border-blue-400 hover:bg-blue-50"
                }`}
            >
              <input {...getInputProps()} />
              <div className="text-6xl mb-4">📁</div>
              <p className="text-xl font-medium text-slate-700 mb-2">
                {isDragActive ? "松开即可上传" : "拖拽图片到这里"}
              </p>
              <p className="text-slate-400 mb-6">或点击选择文件</p>
              <p className="text-sm text-slate-400">
                支持 JPG、PNG、WebP，最大 10MB
              </p>
            </div>
          )}

          {/* Preview: Show original + button */}
          {stage === "preview" && (
            <div className="bg-white rounded-2xl shadow-sm p-8 text-center">
              <img
                src={originalUrl}
                alt="原图"
                className="max-h-80 mx-auto rounded-xl object-contain mb-6"
              />
              <div className="flex gap-3 justify-center">
                <button
                  onClick={handleRemoveBg}
                  className="px-8 py-3 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-xl transition-colors"
                >
                  ✨ 去除背景
                </button>
                <button
                  onClick={handleReset}
                  className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-medium rounded-xl transition-colors"
                >
                  重新选择
                </button>
              </div>
            </div>
          )}

          {/* Processing */}
          {stage === "processing" && (
            <div className="bg-white rounded-2xl shadow-sm p-16 text-center">
              <div className="text-5xl mb-4 animate-spin inline-block">⚙️</div>
              <p className="text-xl font-medium text-slate-700">正在处理中...</p>
              <p className="text-slate-400 mt-2">通常需要 3-10 秒</p>
            </div>
          )}

          {/* Done: Compare + Download */}
          {stage === "done" && (
            <div className="bg-white rounded-2xl shadow-sm p-8">
              <div className="grid grid-cols-2 gap-6 mb-8">
                <div className="text-center">
                  <p className="text-sm font-medium text-slate-500 mb-3">原图</p>
                  <img
                    src={originalUrl}
                    alt="原图"
                    className="w-full rounded-xl object-contain max-h-64"
                  />
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-slate-500 mb-3">去背景后</p>
                  <div
                    className="w-full rounded-xl max-h-64 overflow-hidden"
                    style={{
                      backgroundImage:
                        "linear-gradient(45deg, #ccc 25%, transparent 25%), linear-gradient(-45deg, #ccc 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ccc 75%), linear-gradient(-45deg, transparent 75%, #ccc 75%)",
                      backgroundSize: "20px 20px",
                      backgroundPosition: "0 0, 0 10px, 10px -10px, -10px 0px",
                    }}
                  >
                    <img
                      src={resultUrl}
                      alt="去背景后"
                      className="w-full object-contain max-h-64"
                    />
                  </div>
                </div>
              </div>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={handleDownload}
                  className="px-8 py-3 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-xl transition-colors"
                >
                  ⬇️ 下载 PNG
                </button>
                <button
                  onClick={handleReset}
                  className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-medium rounded-xl transition-colors"
                >
                  重新上传
                </button>
              </div>
            </div>
          )}

          {/* Error */}
          {stage === "error" && (
            <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
              <div className="text-5xl mb-4">❌</div>
              <p className="text-xl font-medium text-red-500 mb-2">处理失败</p>
              <p className="text-slate-500 mb-6">{errorMsg}</p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={handleRemoveBg}
                  className="px-8 py-3 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-xl transition-colors"
                >
                  重试
                </button>
                <button
                  onClick={handleReset}
                  className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-medium rounded-xl transition-colors"
                >
                  重新上传
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="py-6 text-center text-sm text-slate-400">
        <p>图片不会被存储，处理完即丢弃 · Powered by{" "}
          <a href="https://www.remove.bg" target="_blank" rel="noopener noreferrer" className="underline hover:text-slate-600">
            Remove.bg
          </a>
        </p>
      </footer>
    </main>
  );
}
