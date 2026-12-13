import { createContext, useContext } from 'react';

export interface SourceContextValue {
  openSource: (id: string) => void;
}

export const SourceContext = createContext<SourceContextValue>({ openSource: () => undefined });
export const useSource = () => useContext(SourceContext);
