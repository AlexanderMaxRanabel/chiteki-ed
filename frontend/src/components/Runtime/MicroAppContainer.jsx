import React, { useState, useEffect, useMemo } from 'react';
import { AlertTriangle, Play } from 'lucide-react';

const MicroAppContainer = ({ code }) => {
    const [Component, setComponent] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!code) return;

        try {
            // Simplified Runtime:
            // We expect 'code' to be the BODY of a functional component.
            // e.g., "const [x, setX] = useState(0); return <button onClick={...}>...</button>"

            // We construct a Function that returns the component.
            // It has access to React hooks via the arguments.

            const scope = { React, useState, useEffect };
            const scopeKeys = Object.keys(scope);
            const scopeValues = Object.values(scope);

            // The AI provides the inner body. We wrap it.
            // Note: This is a loose sandbox. In production, use iframe/sandpack.
            const componentFactory = new Function(
                ...scopeKeys,
                `return () => { ${code} }`
            );

            const GeneratedComponent = componentFactory(...scopeValues);
            setComponent(() => GeneratedComponent);
            setError(null);
        } catch (err) {
            console.error("Micro-App Compilation Error:", err);
            setError(err.toString());
        }
    }, [code]);

    if (error) {
        return (
            <div className="p-4 bg-red-50 text-red-600 rounded-lg flex items-center gap-2 border border-red-100">
                <AlertTriangle size={18} />
                <span className="font-mono text-sm">{error}</span>
            </div>
        );
    }

    if (!Component) {
        return (
            <div className="flex flex-col items-center justify-center h-64 text-gray-400 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                <Play size={32} className="mb-2 opacity-50" />
                <p>Waiting for App Code...</p>
            </div>
        );
    }

    // Render the Generated Component
    return (
        <div className="micro-app-root bg-white p-6 rounded-xl shadow-sm border border-gray-200 min-h-[300px]">
            <Component />
        </div>
    );
};

export default MicroAppContainer;
