// components/TestCasesTable.jsx
import React from 'react';

export function TestCasesTable({ testCases }) {
  if (!testCases || testCases.length === 0) {
    return (
      <div className="text-center p-8">
        <p className="text-gray-400">No test cases to display</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse border border-gray-700">
        <thead>
          <tr className="bg-gray-800">
            <th className="border border-gray-700 p-3 text-left text-gray-300">Test Case</th>
            <th className="border border-gray-700 p-3 text-left text-gray-300">Input</th>
            <th className="border border-gray-700 p-3 text-left text-gray-300">Expected Result</th>
            <th className="border border-gray-700 p-3 text-left text-gray-300">Category</th>
          </tr>
        </thead>
        <tbody>
          {testCases.map((testCase, index) => (
            <tr key={index} className="hover:bg-gray-800/50">
              <td className="border border-gray-700 p-3 text-gray-300">
                {testCase.title || testCase.name || `Test Case ${index + 1}`}
              </td>
              <td className="border border-gray-700 p-3 text-gray-300 font-mono text-sm">
                {typeof testCase.input === 'object'
                  ? JSON.stringify(testCase.input, null, 2)
                  : String(testCase.input || 'N/A')
                }
              </td>
              <td className="border border-gray-700 p-3 text-gray-300 font-mono text-sm">
                {typeof testCase.expectedResult === 'object'
                  ? JSON.stringify(testCase.expectedResult, null, 2)
                  : String(testCase.expectedResult || 'N/A')
                }
              </td>
              <td className="border border-gray-700 p-3 text-gray-300">
                {testCase.category || 'General'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}