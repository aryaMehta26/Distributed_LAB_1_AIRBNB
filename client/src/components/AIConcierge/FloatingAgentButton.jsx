export default function FloatingAgentButton({ onClick }){
  return (
    <button
      onClick={onClick}
      aria-label="Open AI concierge"
      className="fixed bottom-5 right-5 px-4 py-3 rounded-full shadow-lg border bg-white"
    >AI Concierge</button>
  );
}
