// /src/components/FormInput.jsx (Assumed Structure)

import React from 'react';
import { FileText } from 'lucide-react';

const FormInput = ({ 
    id, 
    label, 
    type, 
    onChange, 
    value, 
    children, 
    placeholder, 
    required = false,
    isSubmitting = false,
    // Removed all file-specific props (isFile, accept, currentFileName)
}) => {
    const InputComponent = 
        type === 'textarea' ? 'textarea' :
        type === 'select' ? 'select' :
        'input';

    const renderInput = () => {
        const inputClasses = "mt-1 p-3 w-full border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 text-sm";
        
        switch (InputComponent) {
            case 'textarea':
                return (
                    <textarea
                        id={id}
                        rows="3"
                        onChange={onChange}
                        value={value || ''}
                        placeholder={placeholder}
                        required={required}
                        disabled={isSubmitting}
                        className={inputClasses}
                    />
                );
            case 'select':
                return (
                    <select
                        id={id}
                        onChange={onChange}
                        value={value || ''}
                        required={required}
                        disabled={isSubmitting}
                        className={inputClasses}
                    >
                        {children}
                    </select>
                );
            case 'input':
            default:
                return (
                    <input
                        id={id}
                        type={type}
                        onChange={onChange}
                        value={value || ''}
                        placeholder={placeholder}
                        required={required}
                        disabled={isSubmitting}
                        className={inputClasses}
                    />
                );
        }
    };

    return (
        <div className="flex flex-col">
            <label htmlFor={id} className="text-sm font-medium text-gray-700 mb-1">
                {label}
            </label>
            {renderInput()}
        </div>
    );
};

export default FormInput;