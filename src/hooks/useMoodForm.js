import { useState } from 'react';

export const useMoodForm = (initialState = {}) => {
  const [formData, setFormData] = useState({
    description: '',
    energy: 50,
    mood: 50,
    era: 50,
    tracks: 20,
    ...initialState
  });

  const updateField = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const reset = () => {
    setFormData({
      description: '',
      energy: 50,
      mood: 50,
      era: 50,
      tracks: 20
    });
  };

  return {
    formData,
    updateField,
    reset
  };
};
