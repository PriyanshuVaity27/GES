// FormInput.js
import React from 'react';

const FormInput = ({ id, label, type = 'text', onChange, value, required, placeholder, children }) => {
  const commonProps = {
    id,
    name: id,
    onChange,
    value,
    required,
    placeholder,
    className: "mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm",
  };

  let inputElement;

  if (type === 'select') {
    // Render a select dropdown
    inputElement = (
      <select {...commonProps}>
        {children}
      </select>
    );
  } else if (type === 'textarea') {
    // Render a textarea (for Description)
    inputElement = (
      <textarea 
        {...commonProps} 
        rows="3"
      />
    );
  } else {
    // Render a standard text or other input (email, tel, number)
    inputElement = (
      <input 
        type={type} 
        {...commonProps} 
        // Force value to be controlled if provided, otherwise leave it up to the parent component
        {...(value !== undefined && { value })}
      />
    );
  }

  return (
    <div className="form-input-group">
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">
        {label}
      </label>
      {inputElement}
    </div>
  );
};

export default FormInput;