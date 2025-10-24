import { useState, useRef, useEffect } from "react";

const LanguageMultiSelect = ({ value = [], onChange, className = "", placeholder = "Enter languages separated by commas" }) => {
  const [inputValue, setInputValue] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef(null);

  // Convert array to comma-separated string for display
  useEffect(() => {
    if (value.length > 0) {
      setInputValue(value.join(", "));
    }
  }, [value]);

  const handleInputChange = (e) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    
    // Split by comma and clean up
    const languages = newValue
      .split(",")
      .map(lang => lang.trim())
      .filter(lang => lang.length > 0);
    
    onChange(languages);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      // Add current input as a language if it's not empty
      const trimmedInput = inputValue.trim();
      if (trimmedInput && !value.includes(trimmedInput)) {
        const newLanguages = [...value, trimmedInput];
        onChange(newLanguages);
        setInputValue("");
      }
    }
  };

  const removeLanguage = (languageToRemove) => {
    const newLanguages = value.filter(lang => lang !== languageToRemove);
    onChange(newLanguages);
    
    // Update input value to reflect the change
    if (newLanguages.length === 0) {
      setInputValue("");
    } else {
      setInputValue(newLanguages.join(", "));
    }
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
  };

  return (
    <div className={`relative ${className}`}>
      <div className="border rounded-lg px-3 py-2 w-full focus-within:ring-2 focus-within:ring-red-500 focus-within:border-transparent">
        {/* Language tags */}
        {value.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {value.map((language, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-800 text-sm rounded-full"
              >
                {language}
                <button
                  type="button"
                  onClick={() => removeLanguage(language)}
                  className="ml-1 text-red-600 hover:text-red-800 focus:outline-none"
                  aria-label={`Remove ${language}`}
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </span>
            ))}
          </div>
        )}
        
        {/* Input field */}
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={value.length === 0 ? placeholder : "Add more languages..."}
          className="w-full border-none outline-none bg-transparent text-sm"
        />
      </div>
      
      {/* Helper text */}
      <p className="text-xs text-gray-500 mt-1">
        Type languages separated by commas or press Enter to add
      </p>
    </div>
  );
};

export default LanguageMultiSelect;
