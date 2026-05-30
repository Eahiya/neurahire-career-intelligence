import { API_BASE } from "../config/api";
import { getAuthHeaderOptional } from "../utils/apiClient";

// Simple cache to prevent refetching intelligence for the same opportunity
const intelligenceCache = new Map();
const trajectoryCache = new Map();

export async function fetchOpportunityIntelligenceStream(opportunity, onChunk, onComplete, onError) {
    const oppId = opportunity.opportunity_id || `${opportunity.title}-${opportunity.company}`;
    
    if (intelligenceCache.has(oppId)) {
        onComplete(intelligenceCache.get(oppId));
        return;
    }

    try {
        const safeOpportunity = {
            title: opportunity.title || "Unknown Role",
            company: opportunity.company || "Unknown Company",
            required_skills: Array.isArray(opportunity.required_skills) ? opportunity.required_skills : (Array.isArray(opportunity.skills) ? opportunity.skills : [])
        };

        const response = await fetch(`${API_BASE}/api/career-intelligence/opportunity-insight`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...getAuthHeaderOptional()
            },
            body: JSON.stringify({ opportunity: safeOpportunity })
        });

        if (!response.ok) {
            throw new Error(`API error: ${response.status}`);
        }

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
                            intelligenceCache.set(oppId, parsed.result);
                            onComplete(parsed.result);
                            return;
                        }
                    } catch (e) {
                        console.error("SSE parse error", e, dataStr);
                    }
                }
            }
        }
        
        // If we reach here and haven't called onComplete, try to fire it with the raw text if possible, but backend guarantees `done: true` event.
    } catch (err) {
        onError(err.message);
    }
}

export async function fetchCareerTrajectoryStream(onChunk, onComplete, onError) {
    const cacheKey = "current_user_trajectory";
    
    if (trajectoryCache.has(cacheKey)) {
        onComplete(trajectoryCache.get(cacheKey));
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/api/career-intelligence/career-trajectory`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...getAuthHeaderOptional()
            }
        });

        if (!response.ok) {
            throw new Error(`API error: ${response.status}`);
        }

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
                            trajectoryCache.set(cacheKey, parsed.result);
                            onComplete(parsed.result);
                            return;
                        }
                    } catch (e) {
                        console.error("SSE parse error", e, dataStr);
                    }
                }
            }
        }
    } catch (err) {
        onError(err.message);
    }
}

// Safe fallback parser to extract partial lists from raw JSON string chunk
export function safeExtractArray(rawStr, key) {
    try {
        const obj = JSON.parse(rawStr);
        if (Array.isArray(obj[key])) return obj[key];
        return [];
    } catch (e) {}
    
    try {
        const match = rawStr.match(new RegExp(`"${key}"\\s*:\\s*\\[([^\\]]*)`));
        if (match && match[1]) {
            const items = match[1].split('",');
            return items.map(s => s.replace(/["\n]/g, '').trim()).filter(s => s.length > 2);
        }
    } catch (e) {}
    return [];
}

const askCache = new Map();

export async function askCareerIntelligenceStream(opportunity, question, matchScore, onChunk, onComplete, onError) {
    const cacheKey = `${opportunity.opportunity_id || opportunity.title}-${question}`;
    
    if (askCache.has(cacheKey)) {
        onComplete(askCache.get(cacheKey));
        return;
    }

    try {
        const safeOpportunity = {
            title: opportunity.title || "Unknown Role",
            company: opportunity.company || "Unknown Company",
            required_skills: Array.isArray(opportunity.required_skills) ? opportunity.required_skills : (Array.isArray(opportunity.skills) ? opportunity.skills : [])
        };

        const response = await fetch(`${API_BASE}/api/career-intelligence/ask`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...getAuthHeaderOptional()
            },
            body: JSON.stringify({ opportunity: safeOpportunity, question, match_score: matchScore })
        });

        if (!response.ok) {
            throw new Error(`API error: ${response.status}`);
        }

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
                            askCache.set(cacheKey, parsed.result);
                            onComplete(parsed.result);
                            return;
                        }
                    } catch (e) {
                        console.error("SSE parse error", e, dataStr);
                    }
                }
            }
        }
    } catch (err) {
        onError(err.message);
    }
}

