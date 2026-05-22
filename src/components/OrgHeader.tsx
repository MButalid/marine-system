import React from 'react';
import { useOrgStore } from '../stores/orgStore';

export const OrgHeader: React.FC = () => {
  const name = useOrgStore((state) => state.name);
  const logo = useOrgStore((state) => state.logo);

  return (
    <div className="flex items-center space-x-3 bg-white px-4 py-1 select-none h-14 border-b border-gray-300">
      {/* Dynamic Logo Box - constrained to max 160x52px, aspect preserved */}
      <div className="flex items-center justify-center w-40 h-[52px] bg-gray-50 border border-gray-200 overflow-hidden shadow-sm">
        {logo ? (
          <img
            src={logo}
            alt={`${name} Logo`}
            className="max-w-full max-h-full object-contain"
          />
        ) : (
          <div className="flex flex-col items-center justify-center p-1">
            <span className="text-[10px] font-bold text-primary leading-tight">ADONIS</span>
            <span className="text-[8px] text-gray-400 font-semibold tracking-wider">NO LOGO</span>
          </div>
        )}
      </div>

      {/* Org Name Display */}
      <div className="flex flex-col justify-center">
        <h1 className="text-sm font-bold text-gray-800 leading-tight m-0 select-text">
          {name}
        </h1>
        <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">
          Enterprise Fleet
        </span>
      </div>
    </div>
  );
};
