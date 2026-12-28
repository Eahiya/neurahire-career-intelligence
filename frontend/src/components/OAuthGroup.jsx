import { useState } from "react";
import { motion } from "framer-motion";
import { Github, Linkedin } from "lucide-react";
import { toast } from "react-hot-toast";

const GoogleIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
);

export default function OAuthGroup() {
    const [loading, setLoading] = useState(null);

    const handleOAuth = (provider) => {
        setLoading(provider);
        // Simulate network request
        setTimeout(() => {
            setLoading(null);
            toast("OAuth integrations coming soon", { icon: "🔌" });
        }, 1500);
    };

    return (
        <div className="nh-oauth">
            <div className="nh-oauth__grid">
                <motion.button 
                    whileHover={{ scale: 1.01, backgroundColor: 'rgba(255,255,255,0.06)' }}
                    whileTap={{ scale: 0.98 }}
                    className="nh-oauth__btn"
                    onClick={() => handleOAuth('google')}
                    disabled={loading !== null}
                    type="button"
                >
                    {loading === 'google' ? <span className="ds-spinner-sm" /> : <GoogleIcon />}
                    <span>Google</span>
                </motion.button>
                <motion.button 
                    whileHover={{ scale: 1.01, backgroundColor: 'rgba(255,255,255,0.06)' }}
                    whileTap={{ scale: 0.98 }}
                    className="nh-oauth__btn"
                    onClick={() => handleOAuth('github')}
                    disabled={loading !== null}
                    type="button"
                >
                    {loading === 'github' ? <span className="ds-spinner-sm" /> : <Github size={16} />}
                    <span>GitHub</span>
                </motion.button>
                <motion.button 
                    whileHover={{ scale: 1.01, backgroundColor: 'rgba(255,255,255,0.06)' }}
                    whileTap={{ scale: 0.98 }}
                    className="nh-oauth__btn"
                    onClick={() => handleOAuth('linkedin')}
                    disabled={loading !== null}
                    type="button"
                >
                    {loading === 'linkedin' ? <span className="ds-spinner-sm" /> : <Linkedin size={16} color="#0A66C2" />}
                    <span>LinkedIn</span>
                </motion.button>
            </div>
            
            <div className="nh-oauth__divider">
                <div className="nh-oauth__line" />
                <span className="nh-oauth__text">or continue with email</span>
                <div className="nh-oauth__line" />
            </div>

            <style>{`
                .nh-oauth {
                    display: flex;
                    flex-direction: column;
                    gap: 1.5rem;
                    margin-bottom: 1.5rem;
                }
                .nh-oauth__grid {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 0.75rem;
                }
                .nh-oauth__btn {
                    background: rgba(255,255,255,0.03);
                    border: 1px solid rgba(255,255,255,0.08);
                    border-radius: 8px;
                    padding: 0.65rem;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.5rem;
                    color: var(--text-2, var(--zinc-400));
                    font-size: 0.85rem;
                    font-weight: 500;
                    cursor: pointer;
                    transition: border-color 0.2s;
                }
                .nh-oauth__btn:hover {
                    color: var(--text-1, var(--zinc-100));
                    border-color: rgba(255,255,255,0.15);
                }
                .nh-oauth__btn:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }
                
                .nh-oauth__divider {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                }
                .nh-oauth__line {
                    flex: 1;
                    height: 1px;
                    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.1) 50%, transparent);
                }
                .nh-oauth__text {
                    font-size: 0.75rem;
                    color: var(--text-3, var(--zinc-500));
                    font-weight: 500;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                }

                .ds-spinner-sm {
                    width: 14px;
                    height: 14px;
                    border: 2px solid rgba(255,255,255,0.2);
                    border-top-color: #fff;
                    border-radius: 50%;
                    animation: auth-spin 0.6s linear infinite;
                }
            `}</style>
        </div>
    );
}
