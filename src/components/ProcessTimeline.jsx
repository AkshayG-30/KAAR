import React from 'react';

const STAGES = ['Initiation', 'Assessment', 'Decision', 'Return', 'Settlement'];

const STAGE_ICON = {
  Initiation: '📋',
  Assessment: '🔍',
  Decision:   '⚖️',
  Return:     '📦',
  Settlement: '✅'
};

export function ProcessTimeline({ currentStage }) {
  const currentIdx = STAGES.indexOf(currentStage);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0, flexWrap: 'wrap', padding: '1rem 0' }}>
      {STAGES.map((stage, idx) => {
        const done    = idx < currentIdx;
        const active  = idx === currentIdx;
        const pending = idx > currentIdx;

        const bgColor    = done ? 'var(--sapPositiveColor)' : active ? 'var(--sapBrandColor)' : '#e5e5e5';
        const textColor  = done || active ? '#fff' : '#666';
        const fontWeight = active ? 'bold' : 'normal';

        return (
          <React.Fragment key={stage}>
            <div style={{
              display:       'flex',
              flexDirection: 'column',
              alignItems:    'center',
              minWidth:      '80px'
            }}>
              <div style={{
                width:        '40px',
                height:       '40px',
                borderRadius: '50%',
                background:   bgColor,
                display:      'flex',
                alignItems:   'center',
                justifyContent: 'center',
                fontSize:     '18px',
                border:       active ? '2px solid var(--sapBrandColor)' : 'none',
                boxShadow:    active ? '0 0 0 3px rgba(0,112,242,0.2)' : 'none'
              }}>
                {STAGE_ICON[stage]}
              </div>
              <div style={{ fontSize: '11px', marginTop: '4px', color: textColor, fontWeight, textAlign: 'center' }}>
                {stage}
              </div>
            </div>
            {idx < STAGES.length - 1 && (
              <div style={{
                flex:        1,
                height:      '3px',
                background:  done ? 'var(--sapPositiveColor)' : '#e5e5e5',
                minWidth:    '20px',
                marginBottom: '20px'
              }} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
