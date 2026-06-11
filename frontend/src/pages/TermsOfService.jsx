import React from 'react';
import { motion } from 'framer-motion';
import { FileText, CheckCircle2 } from 'lucide-react';

const TermsOfService = () => {
  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-[#070711] via-[#0c0c1a] to-[#070711] text-white">
      <div className="max-w-4xl mx-auto">
        
        <motion.div 
          initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className="mb-12 text-center"
        >
          <div className="inline-block p-3 bg-cyan-500/10 rounded-2xl mb-4 border border-cyan-500/20">
            <FileText className="w-8 h-8 text-cyan-400" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">Terms of Service</h1>
          <p className="text-gray-400">Effective Date: June 6, 2026</p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }}
          className="bg-[#121226]/50 backdrop-blur-lg border border-white/5 rounded-3xl p-8 md:p-12 shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-cyan-500 to-indigo-500"></div>
          
          <div className="space-y-10">
            <section>
              <h2 className="text-2xl font-semibold text-white/90 mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-indigo-400" /> 1. Acceptance of Terms
              </h2>
              <p className="text-gray-300 leading-relaxed pl-7">
                By accessing or using NeuraHire's platform, you agree to be bound by these Terms. If you disagree with any part of the terms, you may not access the service. These terms apply to all visitors, users, and others who access or use the Service.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-white/90 mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-indigo-400" /> 2. User Accounts
              </h2>
              <p className="text-gray-300 leading-relaxed pl-7">
                You are responsible for safeguarding the password that you use to access the Service and for any activities or actions under your password. You must notify us immediately upon becoming aware of any breach of security or unauthorized use of your account.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-white/90 mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-indigo-400" /> 3. Acceptable Use
              </h2>
              <p className="text-gray-300 leading-relaxed pl-7">
                You agree not to use the Service to generate false, misleading, or fraudulent professional information. While our AI assists in highlighting your skills, you remain solely responsible for the accuracy of the information presented to potential employers.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-white/90 mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-indigo-400" /> 4. Subscriptions & Billing
              </h2>
              <p className="text-gray-300 leading-relaxed pl-7">
                Some parts of the Service are billed on a subscription basis. You will be billed in advance on a recurring and periodic basis. All payment transactions are securely processed through our payment provider (Stripe).
              </p>
            </section>
          </div>
          
        </motion.div>
      </div>
    </div>
  );
};

export default TermsOfService;
