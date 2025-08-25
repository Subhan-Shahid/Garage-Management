import React from 'react';
import InsuranceClaim from '@/components/insurance/InsuranceClaim';

const InsuranceClaimPage: React.FC = () => {
  return (
    <div 
      className="container mx-auto px-4 py-8 bg-white"
      style={{
        backgroundColor: '#ffffff',
        minHeight: '100vh',
        '--tw-bg-opacity': '1',
      } as React.CSSProperties}
    >
      <InsuranceClaim />
    </div>
  );
};

export default InsuranceClaimPage;
