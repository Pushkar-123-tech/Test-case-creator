// components/Templates/TemplatesGrid.jsx
import React from 'react';
import { Lock, CreditCard, Database, Server, Layout, Zap, Code, Shield, Smartphone, Globe, Cloud, Bot, ArrowRight, CheckCircle2 } from 'lucide-react';

const templates = [
  { 
    icon: Lock, 
    title: 'Authentication Tests', 
    desc: 'Secure your login, signup, and password reset flows with comprehensive edge cases.',
    color: 'text-emerald-400', 
    bg: 'bg-emerald-400/10',
    requirement: 'Create comprehensive test cases for user authentication system including login, signup, password reset, email verification, session management, and security validations. Include edge cases like invalid credentials, rate limiting, SQL injection attempts, and concurrent login scenarios.',
    module: 'Authentication',
    testType: 'Security',
    caseCount: '15'
  },
  { 
    icon: CreditCard, 
    title: 'Payment Processing', 
    desc: 'Validate transactions, handle failed responses, and cover edge payment scenarios.',
    color: 'text-purple-400', 
    bg: 'bg-purple-400/10',
    requirement: 'Generate test cases for payment processing system covering credit card validation, transaction processing, refund handling, payment gateway integration, currency conversion, and error scenarios like declined payments, network failures, and timeout conditions.',
    module: 'Payment',
    testType: 'Integration',
    caseCount: '12'
  },
  { 
    icon: Database, 
    title: 'Database Operations', 
    desc: 'Ensure data integrity with CRUD logic, schema constraints, and index testing.',
    color: 'text-amber-400', 
    bg: 'bg-amber-400/10',
    requirement: 'Create test cases for database operations including Create, Read, Update, Delete operations, data validation, referential integrity, indexing performance, backup/restore procedures, and error handling for connection failures and data corruption.',
    module: 'Database',
    testType: 'Integration',
    caseCount: '10'
  },
  { 
    icon: Server, 
    title: 'API Integration', 
    desc: 'Rigorous endpoint checks for payloads, status codes, timeouts, and boundaries.',
    color: 'text-blue-400', 
    bg: 'bg-blue-400/10',
    requirement: 'Generate comprehensive API test cases covering RESTful endpoints, HTTP methods, request/response validation, authentication headers, rate limiting, error status codes, payload size limits, and integration with external services.',
    module: 'API',
    testType: 'Integration',
    caseCount: '15'
  },
  { 
    icon: Layout, 
    title: 'UI Components', 
    desc: 'Test visual components, dynamic forms, and seamless navigation updates.',
    color: 'text-pink-400', 
    bg: 'bg-pink-400/10',
    requirement: 'Create test cases for user interface components including form validation, button interactions, navigation flows, responsive design, accessibility features, loading states, error messages, and cross-browser compatibility.',
    module: 'UI/UX',
    testType: 'E2E',
    caseCount: '12'
  },
  { 
    icon: Zap, 
    title: 'Performance metrics', 
    desc: 'Stress testing, load simulation, and critical response time validations.',
    color: 'text-orange-400', 
    bg: 'bg-orange-400/10',
    requirement: 'Generate performance test cases including load testing, stress testing, response time validation, memory usage monitoring, database query optimization, caching effectiveness, and scalability under high concurrent user scenarios.',
    module: 'Performance',
    testType: 'Performance',
    caseCount: '8'
  },
  { 
    icon: Shield, 
    title: 'Security Audits', 
    desc: 'Prevent XSS, CSRF, Injection attacks, and authorization bypassing algorithms.',
    color: 'text-red-400', 
    bg: 'bg-red-400/10',
    requirement: 'Create security test cases covering SQL injection, XSS attacks, CSRF protection, authentication bypass attempts, input validation, secure headers, encryption validation, and compliance with security standards like OWASP.',
    module: 'Security',
    testType: 'Security',
    caseCount: '15'
  },
  { 
    icon: Smartphone, 
    title: 'Mobile Responsiveness', 
    desc: 'Device emulations, touch events, and viewport mutation test cases.',
    color: 'text-cyan-400', 
    bg: 'bg-cyan-400/10',
    requirement: 'Generate test cases for mobile responsiveness including different screen sizes, touch gestures, orientation changes, device-specific features, offline functionality, push notifications, and compatibility with various mobile browsers.',
    module: 'Mobile',
    testType: 'E2E',
    caseCount: '10'
  },
  { 
    icon: Bot, 
    title: 'AI Module Testing', 
    desc: 'Evaluate generative AI endpoints, prompt safety, and token limit constraints.',
    color: 'text-indigo-400', 
    bg: 'bg-indigo-400/10',
    requirement: 'Create test cases for AI/ML features including prompt validation, response quality assessment, token limits, rate limiting, model fallback scenarios, data privacy compliance, and error handling for AI service failures.',
    module: 'AI',
    testType: 'Integration',
    caseCount: '12'
  },
];

export function TemplatesGrid({ onSelectTemplate }) {
  console.log('TemplatesGrid component rendered');

  const handleTemplateClick = (template) => {
    if (onSelectTemplate) {
      onSelectTemplate(template);
    }
  };

  return (
    <div className="p-7 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="syne text-[28px] font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#e8e8f0] to-[#8a8a9a] mb-2">Test Templates Library</h1>
        <p className="text-[14px] text-[#8a8a9a] max-w-2xl">
          Accelerate your testing workflow with our pre-configured AI generation templates. Select a scenario to immediately construct rigorous test cases tailored to your logic.
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {templates.map((template, index) => (
          <div
            key={index}
            className="group relative bg-[#0f0f1d] border border-[#2a2a3c] hover:border-[#6c63ff]/50 rounded-2xl p-6 cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_30px_rgb(108,99,255,0.12)] overflow-hidden"
            onClick={() => handleTemplateClick(template)}
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-b from-[#6c63ff]/10 to-transparent rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-5 transition-transform duration-300 group-hover:scale-110 ${template.bg}`}>
              <template.icon size={24} className={template.color} />
            </div>
            
            <h3 className="syne text-lg font-bold text-[#e8e8f0] mb-2 group-hover:text-white transition-colors">{template.title}</h3>
            <p className="text-[13px] text-[#66667a] leading-relaxed mb-6 group-hover:text-[#8a8a9a] transition-colors">{template.desc}</p>
            
            <div className="flex items-center text-xs font-semibold text-[#6c63ff] opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
              <span>Use Template</span>
              <ArrowRight size={14} className="ml-1.5" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}