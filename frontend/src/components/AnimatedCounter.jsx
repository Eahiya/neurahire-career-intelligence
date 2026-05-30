import React, { useEffect } from "react";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";

export default function AnimatedCounter({ value, suffix = "%" }) {
    const count = useMotionValue(0);
    const rounded = useTransform(count, Math.round);

    useEffect(() => {
        const animation = animate(count, value, { duration: 1.2, ease: "easeOut" });
        return animation.stop;
    }, [value, count]);

    return (
        <>
            <motion.span>{rounded}</motion.span>
            <span>{suffix}</span>
        </>
    );
}
