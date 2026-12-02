const ShortcutKey = ({ children }) => {
  return (
    <kbd className="inline-flex min-w-5 items-center justify-center rounded-md border border-line bg-[#F4F6FB] px-1.5 py-0.5 font-sans text-[10px] font-bold tabular-nums text-[#4A5266]">
      {children}
    </kbd>
  );
};

export default ShortcutKey;
