import * as React from "react"
import { cn } from "@/lib/utils"

// This hook removes yellow autofill background with a more reliable solution
const useNoYellowAutofill = () => {
  React.useEffect(() => {
    // Create style element if it doesn't exist
    let style = document.getElementById('no-yellow-autofill');
    
    if (!style) {
      style = document.createElement('style');
      style.id = 'no-yellow-autofill';
      style.innerHTML = `
        /* For WebKit browsers */
        input:-webkit-autofill,
        input:-webkit-autofill:hover,
        input:-webkit-autofill:focus,
        input:-webkit-autofill:active,
        textarea:-webkit-autofill,
        textarea:-webkit-autofill:hover,
        textarea:-webkit-autofill:focus,
        textarea:-webkit-autofill:active,
        select:-webkit-autofill,
        select:-webkit-autofill:hover,
        select:-webkit-autofill:focus,
        select:-webkit-autofill:active {
          -webkit-box-shadow: 0 0 0 1000px white inset !important;
          -webkit-text-fill-color: #1e293b !important;
          transition: background-color 5000s ease-in-out 0s !important;
          background-color: white !important;
          background-image: none !important;
          color: #1e293b !important;
          caret-color: #1e293b !important;
        }
        
        /* For dark mode */
        .dark input:-webkit-autofill,
        .dark input:-webkit-autofill:hover,
        .dark input:-webkit-autofill:focus,
        .dark input:-webkit-autofill:active,
        .dark textarea:-webkit-autofill,
        .dark textarea:-webkit-autofill:hover,
        .dark textarea:-webkit-autofill:focus,
        .dark textarea:-webkit-autofill:active,
        .dark select:-webkit-autofill,
        .dark select:-webkit-autofill:hover,
        .dark select:-webkit-autofill:focus,
        .dark select:-webkit-autofill:active {
          -webkit-box-shadow: 0 0 0 1000px #0f172a inset !important;
          -webkit-text-fill-color: #e2e8f0 !important;
          transition: background-color 5000s ease-in-out 0s !important;
          background-color: #0f172a !important;
          background-image: none !important;
          color: #e2e8f0 !important;
          caret-color: #e2e8f0 !important;
        }
        
        /* For Firefox */
        input:-moz-autofill,
        input:-moz-autofill:hover,
        input:-moz-autofill:focus,
        input:-moz-autofill:active {
          background-color: white !important;
          color: #1e293b !important;
          filter: none;
        }
        
        .dark input:-moz-autofill,
        .dark input:-moz-autofill:hover,
        .dark input:-moz-autofill:focus,
        .dark input:-moz-autofill:active {
          background-color: #0f172a !important;
          color: #e2e8f0 !important;
          filter: none;
        }
        
        /* Remove autofill icon */
        input::-webkit-credentials-auto-fill-button,
        input::-webkit-credentials-auto-fill-button:hover,
        input::-webkit-credentials-auto-fill-button:active {
          visibility: hidden;
          display: none !important;
          pointer-events: none;
          position: absolute;
          right: 0;
          width: 0;
          height: 0;
          margin: 0;
          padding: 0;
          opacity: 0;
        }
      `;
      document.head.appendChild(style);
    }
    
    // Force reflow to ensure styles are applied
    const inputs = document.querySelectorAll('input, textarea, select');
    inputs.forEach(input => {
      // Trigger reflow
      const value = input.getAttribute('value');
      input.setAttribute('value', value || '');
    });
    
    return () => {
      // Clean up only if this is the last instance
      if (document.querySelectorAll('[id="no-yellow-autofill"]').length === 1) {
        const style = document.getElementById('no-yellow-autofill');
        if (style) {
          document.head.removeChild(style);
        }
      }
    };
  }, []);
};

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <div className="relative">
        <input
          type={type}
          className={cn(
            "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
            "[&:-webkit-autofill]:!bg-white [&:-webkit-autofill]:!text-foreground dark:[&:-webkit-autofill]:!bg-slate-900 dark:[&:-webkit-autofill]:!text-slate-200",
            className
          )}
          style={{
            WebkitBoxShadow: '0 0 0 1000px white inset',
            WebkitTextFillColor: '#000',
            boxShadow: '0 0 0 1000px white inset',
            transition: 'background-color 5000s ease-in-out 0s',
          }}
          ref={ref}
          {...props}
        />
      </div>
    )
  }
)

Input.displayName = "Input"

export { Input }
