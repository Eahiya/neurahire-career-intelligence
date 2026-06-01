// frontend/src/services/careerProgressionAiService.js
import { API_BASE } from "../config/api";

export async function fetchCareerHealth() {
    try {
        const response = await fetch(`${API_BASE}/api/career-progression/health`, {
            headers: {
                "Authorization": `Bearer ${localStorage.getItem("neurahire_token")}`
            }
        });
        if (!response.ok) throw new Error("Failed to fetch health score");
        return await response.json();
    } catch (e) {
        console.error(e);
        return { health_score: 50, breakdown: { ats: 50, completeness: 50, market_relevance: 50 } };
    }
}

export async function fetchMissionsStream(onChunk, onComplete, onError) {
    try {
        const response = await fetch(`${API_BASE}/api/career-progression/missions`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${localStorage.getItem("neurahire_token")}`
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
                "Authorization": `Bearer ${localStorage.getItem("neurahire_token")}`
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
