"use client";

import { useParams } from "next/navigation";
import { useState } from "react";

const BACKEND = "http://localhost:8081";

export default function ChunksPage() {
    const params = useParams();
    const repoId = params.repoId as string;

    const [chunkSize, setChunkSize] = useState<string>("100");
    const [chunks, setChunks] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchChunks = async () => {
        const size = parseInt(chunkSize);
        if (isNaN(size) || size <= 0) {
            setError("Please enter a valid chunk size");
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const res = await fetch(
                `${BACKEND}/repos/${repoId}/chunks?chunkSize=${size}`
            );

            if (!res.ok) {
                throw new Error(`Failed to fetch chunks: ${res.statusText}`);
            }

            const data = await res.json();
            setChunks(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : "An error occurred");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: 32, maxWidth: 1200, margin: "0 auto" }}>
            <h1>Repository Chunk Configuration</h1>
            <p style={{ color: "#666", marginBottom: 24 }}>
                Repository ID: <strong>{repoId}</strong>
            </p>

            <div style={{ marginBottom: 32 }}>
                <label
                    htmlFor="chunkSize"
                    style={{ display: "block", marginBottom: 8, fontWeight: 500 }}
                >
                    Chunk Size:
                </label>
                <input
                    id="chunkSize"
                    type="text"
                    pattern="[0-9]*"
                    value={chunkSize}
                    onChange={(e) => {
                        const val = e.target.value;
                        if (val === "" || /^\d+$/.test(val)) {
                            setChunkSize(val);
                        }
                    }}
                    style={{
                        padding: "8px 12px",
                        fontSize: 16,
                        border: "1px solid #ccc",
                        borderRadius: 4,
                        marginRight: 12,
                        width: 200,
                    }}
                    placeholder="Enter chunk size"
                />
                <button
                    onClick={fetchChunks}
                    disabled={loading}
                    style={{
                        padding: "8px 16px",
                        fontSize: 16,
                        backgroundColor: loading ? "#ccc" : "#0070f3",
                        color: "white",
                        border: "none",
                        borderRadius: 4,
                        cursor: loading ? "not-allowed" : "pointer",
                    }}
                >
                    {loading ? "Fetching..." : "Fetch Chunks"}
                </button>
            </div>

            {error && (
                <div
                    style={{
                        padding: 16,
                        backgroundColor: "#fee",
                        color: "#c00",
                        borderRadius: 4,
                        marginBottom: 24,
                    }}
                >
                    <strong>Error:</strong> {error}
                </div>
            )}

            {chunks.length > 0 && (
                <div>
                    <h2>Fetched Chunks ({chunks.length} total)</h2>
                    <div
                        style={{
                            display: "grid",
                            gap: 16,
                            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
                        }}
                    >
                        {chunks.map((chunk, index) => (
                            <div
                                key={index}
                                style={{
                                    padding: 16,
                                    backgroundColor: "#f5f5f5",
                                    borderRadius: 4,
                                    border: "1px solid #ddd",
                                }}
                            >
                                <div
                                    style={{
                                        fontSize: 12,
                                        color: "#666",
                                        marginBottom: 8,
                                        fontWeight: 500,
                                    }}
                                >
                                    Chunk #{index + 1}
                                </div>
                                <div
                                    style={{
                                        fontSize: 14,
                                        whiteSpace: "pre-wrap",
                                        wordBreak: "break-word",
                                        maxHeight: 200,
                                        overflow: "auto",
                                    }}
                                >
                                    {chunk}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {!loading && chunks.length === 0 && !error && (
                <p style={{ color: "#666", textAlign: "center", marginTop: 48 }}>
                    Enter a chunk size and click "Fetch Chunks" to load repository chunks.
                </p>
            )}
        </div>
    );
}
