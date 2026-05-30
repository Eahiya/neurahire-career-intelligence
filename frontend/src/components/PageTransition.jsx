import React from "react";
import { motion } from "framer-motion";
import { motionConfig } from "../motionConfig";

export default function PageTransition({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={motionConfig.transition}
      style={{ minHeight: "100vh" }}
    >
      {children}
    </motion.div>
  );
}
