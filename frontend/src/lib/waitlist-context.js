import { createContext, useContext, useState, useCallback } from "react";

const WaitlistContext = createContext({
  open: false,
  openModal: () => {},
  closeModal: () => {},
});

export const WaitlistProvider = ({ children }) => {
  const [open, setOpen] = useState(false);

  const openModal = useCallback(() => setOpen(true), []);
  const closeModal = useCallback(() => setOpen(false), []);

  return (
    <WaitlistContext.Provider value={{ open, openModal, closeModal, setOpen }}>
      {children}
    </WaitlistContext.Provider>
  );
};

export const useWaitlist = () => useContext(WaitlistContext);
