import React from 'react';
import { Helmet } from 'react-helmet-async';

export default function SEO({ 
  title, 
  description, 
  keywords, 
  canonicalUrl, 
  ogImage, 
  noindex = false 
}) {
  const siteName = "NeuraHire";
  const fullTitle = title ? `${title} | ${siteName}` : `${siteName} | Career Intelligence`;
  
  const defaultDesc = "NeuraHire helps you get interview-ready by analyzing your career profile with AI Career Intelligence. Get instant ATS insights, keyword optimization, and smart feedback to boost your chances.";
  const metaDescription = description || defaultDesc;
  
  const defaultKeywords = "AI Resume Builder, Career Intelligence, ATS Optimizer, Resume Review, Technical Interview AI, Interview Prep, Resume Keywords";
  const metaKeywords = keywords ? `${keywords}, ${defaultKeywords}` : defaultKeywords;
  
  const currentUrl = canonicalUrl || (typeof window !== 'undefined' ? window.location.href : "https://neurahire.com");
  const defaultImage = "https://neurahire.com/src/assets/neurahire-logo.png"; // Assuming standard absolute URL for sharing
  const finalOgImage = ogImage || defaultImage;

  return (
    <Helmet>
      {/* Standard Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="description" content={metaDescription} />
      <meta name="keywords" content={metaKeywords} />
      {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}

      {/* Crawling Rules */}
      {noindex ? (
        <meta name="robots" content="noindex, nofollow" />
      ) : (
        <meta name="robots" content="index, follow" />
      )}

      {/* OpenGraph Tags */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={currentUrl} />
      <meta property="og:image" content={finalOgImage} />
      <meta property="og:site_name" content={siteName} />

      {/* Twitter Tags */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={metaDescription} />
      <meta name="twitter:image" content={finalOgImage} />
    </Helmet>
  );
}
