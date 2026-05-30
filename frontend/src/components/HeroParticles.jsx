import React, { useCallback } from "react";
import Particles from "react-tsparticles";
import { loadSlim } from "tsparticles-slim";

export default function HeroParticles() {
    const particlesInit = useCallback(async (engine) => {
        await loadSlim(engine);
    }, []);

    return (
        <Particles
            id="tsparticles"
            init={particlesInit}
            style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                zIndex: 0, // ensure it sits between background glow (-1) and text (3)
            }}
            options={{
                fullScreen: { enable: false, zIndex: 0 },
                fpsLimit: 60, // Smooth 60FPS
                interactivity: {
                    events: {
                        onHover: {
                            enable: true,
                            mode: "grab", // Grab mode forms temporary constellations to the mouse pointer
                        },
                        onClick: {
                            enable: true,
                            mode: "push",
                        },
                        resize: true,
                    },
                    modes: {
                        grab: {
                            distance: 140,
                            links: {
                                opacity: 0.8,
                                color: "#7b61ff" // Matches the gradient brand color
                            },
                        },
                        push: {
                            quantity: 4,
                        },
                    },
                },
                particles: {
                    color: {
                        value: "#3b82f6", // Brand secondary color
                    },
                    links: {
                        color: "#6b7280", // Subtle grey lines
                        distance: 150,
                        enable: true,
                        opacity: 0.4,
                        width: 1,
                    },
                    move: {
                        direction: "none",
                        enable: true,
                        outModes: {
                            default: "bounce", // Keeps particles inside the hero wrapper
                        },
                        random: false,
                        speed: 1.5,
                        straight: false,
                    },
                    number: {
                        density: {
                            enable: true,
                            area: 800,
                        },
                        value: 65, // Elegant number, not overwhelming
                    },
                    opacity: {
                        value: 0.6,
                    },
                    shape: {
                        type: "circle",
                    },
                    size: {
                        value: { min: 1, max: 2.5 }, // Varying star sizes
                    },
                },
                detectRetina: true,
            }}
        />
    );
}
