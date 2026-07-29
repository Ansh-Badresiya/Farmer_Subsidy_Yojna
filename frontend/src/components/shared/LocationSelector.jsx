import React, { useEffect } from 'react';
import { useLocation } from '../../hooks/useLocation';

export const LocationSelector = ({
  value = { state: '', district: '', village: '' },
  onChange,
  showVillage = true,
  disabled = false,
  required = false,
  errors = {}
}) => {
  const loc = useLocation(value.state, value.district, value.village);

  // Sync internal state ONLY when upstream value changes externally
  useEffect(() => {
    if (value.state !== undefined && value.state !== loc.selectedState) loc.setSelectedState(value.state);
    if (value.district !== undefined && value.district !== loc.selectedDistrict) loc.setSelectedDistrict(value.district);
    if (showVillage && value.village !== undefined && value.village !== loc.selectedVillage) loc.setSelectedVillage(value.village);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value.state, value.district, value.village]);

  return (
    <>
      <div>
        <label className="gov-label">
          State {required && <span style={{ color: '#C0392B' }}>*</span>}
        </label>
        <select
          value={loc.selectedState}
          onChange={(e) => {
            const val = e.target.value;
            loc.handleStateChange(val);
            if (onChange) {
              onChange({ state: val, district: '', village: '' });
            }
          }}
          disabled={disabled || loc.loading}
          className="gov-input"
          required={required}
        >
          <option value="">-- Select State --</option>
          {loc.states.map((s) => (
            <option key={s.name} value={s.name}>{s.name}</option>
          ))}
        </select>
        {errors.state && <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#C0392B' }}>{errors.state}</p>}
      </div>

      <div>
        <label className="gov-label">
          District {required && <span style={{ color: '#C0392B' }}>*</span>}
        </label>
        <select
          value={loc.selectedDistrict}
          onChange={(e) => {
            const val = e.target.value;
            loc.handleDistrictChange(val);
            if (onChange) {
              onChange({ state: loc.selectedState, district: val, village: '' });
            }
          }}
          disabled={disabled || loc.loading || !loc.selectedState}
          className="gov-input"
          required={required}
        >
          <option value="">
            {!loc.selectedState ? '-- Select a State first --' : '-- Select District --'}
          </option>
          {loc.districts.map((d) => (
            <option key={d.name} value={d.name}>{d.name}</option>
          ))}
        </select>
        {errors.district && <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#C0392B' }}>{errors.district}</p>}
      </div>

      {showVillage && (
        <div>
          <label className="gov-label">
            Village / Town {required && <span style={{ color: '#C0392B' }}>*</span>}
          </label>
          <input
            type="text"
            value={loc.selectedVillage}
            onChange={(e) => {
              const val = e.target.value;
              loc.handleVillageChange(val);
              if (onChange) {
                onChange({ state: loc.selectedState, district: loc.selectedDistrict, village: val });
              }
            }}
            disabled={disabled}
            className="gov-input"
            required={required}
            placeholder="Enter village or town name"
          />
          {errors.village && <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#C0392B' }}>{errors.village}</p>}
        </div>
      )}
    </>
  );
};
