
import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { ResumeBuilder } from './components/ResumeBuilder';
import { InternshipTracker } from './components/InternshipTracker';
import { InternshipListings } from './components/InternshipListings';
import { AIToolsDashboard } from './components/AIToolsDashboard';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('resume');

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
        {activeTab === 'resume' && <ResumeBuilder />}
        {activeTab === 'aitools' && <AIToolsDashboard />}
        {activeTab === 'tracker' && <InternshipTracker />}
        {activeTab === 'internships' && <InternshipListings />}
      </div>
    </Layout>
  );
};

export default App;
