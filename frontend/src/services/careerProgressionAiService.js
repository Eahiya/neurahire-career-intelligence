// frontend/src/services/careerProgressionAiService.js
import { API_BASE } from "../config/api";
import { getAuthHeaderOptional } from "../utils/apiClient";

export async function fetchCareerHealth() {
    // No fabricated 50/100 fallback — a failure returns null so the UI can
    // show an honest "unavailable" state instead of a fake score.
    try {
        const response = await fetch(`${API_BASE}/api/career-progression/health`, {
            headers: getAuthHeaderOptional()
        });
        if (!response.ok) throw new Error("Failed to fetch health score");
        return await response.json();
    } catch (e) {
        console.error(e);
        return null;
    }
}

export async function fetchMissionsStream(onChunk, onComplete, onError) {
    try {
        const response = await fetch(`${API_BASE}/api/career-progression/missions`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...getAuthHeaderOptional()
            }
        });

        if (!response.ok) throw new Error("API error");

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let accumulatedRawText = "";
        
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            
            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split('\n');
            
            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    const dataStr = line.replace('data: ', '').trim();
                    if (!dataStr) continue;
                    
                    try {
                        const parsed = JSON.parse(dataStr);
                        if (parsed.error) {
                            onError(parsed.error);
                            return;
                        }
                        
                        if (parsed.chunk) {
                            accumulatedRawText += parsed.chunk;
                            onChunk(accumulatedRawText);
                        }
                        
                        if (parsed.done && parsed.result) {
                            onComplete(parsed.result);
                            return;
                        }
                    } catch (e) {
                        console.error("SSE parse error", e);
                    }
                }
            }
        }
    } catch (err) {
        onError(err.message);
    }
}

export async function fetchWeeklyReportStream(onChunk, onComplete, onError) {
    try {
        const response = await fetch(`${API_BASE}/api/career-progression/weekly-report`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...getAuthHeaderOptional()
            }
        });

        if (!response.ok) throw new Error("API error");

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let accumulatedRawText = "";
        
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            
            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split('\n');
            
            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    const dataStr = line.replace('data: ', '').trim();
                    if (!dataStr) continue;
                    
                    try {
                        const parsed = JSON.parse(dataStr);
                        if (parsed.error) {
                            onError(parsed.error);
                            return;
                        }
                        
                        if (parsed.chunk) {
                            accumulatedRawText += parsed.chunk;
                            onChunk(accumulatedRawText);
                        }
                        
                        if (parsed.done && parsed.result) {
                            onComplete(parsed.result);
                            return;
                        }
                    } catch (e) {
                        console.error("SSE parse error", e);
                    }
                }
            }
        }
    } catch (err) {
        onError(err.message);
    }
}

export async function fetchTwinData() {
    try {
        const response = await fetch(`${API_BASE}/api/career-progression/twin`, {
            headers: getAuthHeaderOptional()
        });
        if (!response.ok) throw new Error("Failed to fetch twin data");
        return await response.json();
    } catch (e) {
        console.error(e);
        return null;
    }
}

export async function fetchConstellationData() {
    try {
        const response = await fetch(`${API_BASE}/api/career-progression/constellation`, {
            headers: getAuthHeaderOptional()
        });
        if (!response.ok) throw new Error("Failed to fetch constellation data");
        return await response.json();
    } catch (e) {
        console.error(e);
        return null;
    }
}
