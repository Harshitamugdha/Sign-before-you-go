import { createContext, useContext } from 'react';

// Lets any component fire a React Bits ClickSpark burst at a screen point.
export const SparkContext = createContext({ spark: () => {} });
export const useSpark = () => useContext(SparkContext);
