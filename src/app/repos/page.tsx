"use client";

import { useEffect, useState } from "react";

const CLIENT_ID = "Ov23lijkxwg9tpQE4VBt";
const BACKEND = "http://localhost:8081";

type Repo = {
    id: number;
    full_name: string;
};

export default function ReposPage() {

    const [connected, setConnected] = useState(false);
    const [repos, setRepos] = useState<Repo[]>([]);
    const [connectedRepoId, setConnectedRepoId] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    // 1️⃣ Check GitHub status
    useEffect(() => {
        fetch(`${BACKEND}/github/status`)
            .then(res => res.json())
            .then(data => {
                setConnected(data.connected);

                if (data.connected) {
                    loadRepos();
                }
            })
            .catch(() => setConnected(false));
    }, []);

    // 2️⃣ Load repos
    const loadRepos = () => {
        fetch(`${BACKEND}/repos/github`)
            .then(res => res.json())
            .then(data => setRepos(data))
            .catch(() => setRepos([]));
    };

    // Redirect to GitHub OAuth
    const connectGithub = () => {
        window.location.href =
            `https://github.com/login/oauth/authorize` +
            `?client_id=${CLIENT_ID}` +
            `&scope=repo`;
    };

    // Connect selected repo
    const connectRepo = async (fullName: string) => {
        setLoading(true);

        const res = await fetch(`${BACKEND}/repos/connect`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ repoFullName: fullName })
        });

        const data = await res.json();
        setConnectedRepoId(data.repoId);
        setLoading(false);

        // Show success message
        alert("Repository connected successfully!");

        // Redirect to chunk configuration page
        window.location.href = `/repos/${data.repoId}/chunks`;
    };

    return (
        <div style={{ padding: 32 }}>

            <h1>GitHub Repositories</h1>

            {!connected && (
                <button onClick={connectGithub}>
                    Connect GitHub
                </button>
            )}

            {connected && (
                <p style={{ color: "green" }}>✅ GitHub Connected</p>
            )}

            <hr />

            {connected && (
                <>
                    <h2>Select Repository</h2>

                    {repos.length === 0 && <p>No repositories found.</p>}

                    <ul>
                        {repos.map(repo => (
                            <li key={repo.id}>
                                {repo.full_name}
                                <button
                                    style={{ marginLeft: 10 }}
                                    disabled={loading}
                                    onClick={() => connectRepo(repo.full_name)}
                                >
                                    Connect
                                </button>
                            </li>
                        ))}
                    </ul>
                </>
            )}

            {connectedRepoId && (
                <p>✅ Connected Repo ID: {connectedRepoId}</p>
            )}

        </div>
    );
}
