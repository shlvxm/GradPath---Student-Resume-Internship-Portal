
import { Tool } from '../types';

export const tools: Tool[] = [
  // --- AI CATEGORY ---
  {
    id: 'ai-summarizer',
    name: 'AI Text Summarizer',
    description: 'Skip the fluff and extract key insights from long articles instantly.',
    category: 'AI',
    icon: 'FileText',
    isAI: true,
    inputs: [{ label: 'Enter long text', type: 'textarea', placeholder: 'Paste text here...', key: 'text' }]
  },
  {
    id: 'ai-grammar',
    name: 'Grammar & Style Fixer',
    description: 'Polish your writing to sound professional and error-free every time.',
    category: 'AI',
    icon: 'CheckCircle',
    isAI: true,
    inputs: [{ label: 'Text to fix', type: 'textarea', placeholder: 'Write something...', key: 'text' }]
  },
  {
    id: 'ai-recipe',
    name: 'AI Recipe Generator',
    description: 'Turn leftover ingredients into delicious meals and stop wasting food.',
    category: 'AI',
    icon: 'Utensils',
    isAI: true,
    inputs: [{ label: 'Ingredients (comma separated)', type: 'text', placeholder: 'Eggs, Spinach, Cheese...', key: 'text' }]
  },
  {
    id: 'ai-code-explainer',
    name: 'Code Explainer',
    description: 'Decode complex logic and master new codebases without the headache.',
    category: 'AI',
    icon: 'Terminal',
    isAI: true,
    inputs: [{ label: 'Paste Code', type: 'textarea', placeholder: 'console.log("hello")...', key: 'text' }]
  },
  {
    id: 'ai-email-writer',
    name: 'Professional Emailer',
    description: "Beat writer's block and send perfectly phrased professional emails in seconds.",
    category: 'AI',
    icon: 'Mail',
    isAI: true,
    inputs: [{ label: 'What is the email about?', type: 'textarea', placeholder: 'Resigning from my job...', key: 'text' }]
  },
  {
    id: 'ai-travel-planner',
    name: 'AI Travel Itinerary',
    description: 'Eliminate planning stress with custom itineraries built for your dream trip.',
    category: 'AI',
    icon: 'Map',
    isAI: true,
    inputs: [{ label: 'Destination & Duration', type: 'text', placeholder: '3 days in Tokyo...', key: 'text' }]
  },

  // --- TEXT CATEGORY ---
  {
    id: 'word-counter',
    name: 'Word Counter',
    description: 'Hit exact length requirements for your writing with precision stats.',
    category: 'Text',
    icon: 'Type',
    inputs: [{ label: 'Text', type: 'textarea', placeholder: 'Start typing...', key: 'text' }]
  },
  {
    id: 'lorem-ipsum',
    name: 'Lorem Ipsum Gen',
    description: 'Bring your design mockups to life with instant placeholder text.',
    category: 'Text',
    icon: 'Hash',
    inputs: [{ label: 'Paragraphs', type: 'number', placeholder: '5', key: 'text' }]
  },
  {
    id: 'case-converter',
    name: 'Case Converter',
    description: 'Stop retyping text—fix casing for documents or code in one click.',
    category: 'Text',
    icon: 'Type',
    inputs: [
      { label: 'Text', type: 'textarea', placeholder: 'hello world', key: 'text' },
      { label: 'Select Case', type: 'select', key: 'mode', options: ['UPPERCASE', 'lowercase', 'Title Case', 'camelCase'] }
    ]
  },

  // --- DEV CATEGORY ---
  {
    id: 'json-formatter',
    name: 'JSON Formatter',
    description: 'Tame messy data and find bugs faster with structured, readable JSON.',
    category: 'Dev',
    icon: 'Code',
    inputs: [{ label: 'Messy JSON', type: 'textarea', placeholder: '{"a":1}', key: 'text' }]
  },
  {
    id: 'password-gen',
    name: 'Secure Password Gen',
    description: 'Shield your digital life with unhackable, high-entropy secure passwords.',
    category: 'Dev',
    icon: 'Lock',
    inputs: [{ label: 'Length', type: 'number', placeholder: '16', key: 'text' }]
  },
  {
    id: 'base64-tool',
    name: 'Base64 Encoder',
    description: 'Convert between text and Base64 effortlessly for secure data handling.',
    category: 'Dev',
    icon: 'Database',
    inputs: [
      { label: 'Content', type: 'textarea', key: 'text' },
      { label: 'Mode', type: 'select', key: 'mode', options: ['Encode', 'Decode'] }
    ]
  },

  // --- MATH CATEGORY ---
  {
    id: 'bmi-calc',
    name: 'BMI Calculator',
    description: 'Track your fitness progress with a quick, accurate health metric check.',
    category: 'Math',
    icon: 'User',
    inputs: [
      { label: 'Weight (kg)', type: 'number', key: 'weight' },
      { label: 'Height (cm)', type: 'number', key: 'height' }
    ]
  },
  {
    id: 'tip-calc',
    name: 'Tip Calculator',
    description: 'End awkward math at dinner by splitting bills and tips fairly in seconds.',
    category: 'Math',
    icon: 'DollarSign',
    inputs: [
      { label: 'Bill Amount', type: 'number', key: 'bill' },
      { label: 'Tip Percentage', type: 'number', key: 'tip' },
      { label: 'Split between', type: 'number', key: 'split' }
    ]
  }
];
