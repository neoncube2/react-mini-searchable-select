import globals from 'globals';
import js from '@eslint/js';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import reactCompiler from 'eslint-plugin-react-compiler'

/** @type {import('eslint').Linter.Config[]} */
export default [
    js.configs.recommended,
    react.configs.flat.recommended,
    react.configs.flat['jsx-runtime'],
    {
        files: ['**/*.{jsx}'],
        languageOptions: {
            globals: globals.browser
        },
        plugins: {
            'react-hooks': reactHooks,
            'react-compiler': reactCompiler,
        },
        rules: {
            ...reactHooks.configs.recommended.rules,
            'no-unused-vars': 'off',
            'react/display-name': 'off',
            'react/no-unescaped-entities': 'off',
            'react/jsx-no-target-blank': 'off',
            'react/prop-types': 'off',
            // 'react-hooks/rules-of-hooks': 'error',
            // 'react-hooks/exhaustive-deps': 'warn',
            'react-hooks/exhaustive-deps': 'off',
            'react-hooks/refs': 'off',
            'react-hooks/set-state-in-effect': 'off',
            'react-hooks/immutability': 'off',
            'react-hooks/purity': 'off',
            'react-compiler/react-compiler': 'error'
        },
        settings: {
            react: {
                version: 'detect'
            },
        }
    }
];
