export default function Field({
  id,
  label,
  icon: Icon,
  wrapperClass = "",
  inputClass = "pl-12 sm:pl-14 pr-4 py-3.5 sm:py-4 rounded-2xl",
  ...rest
}) {
  return (
    <div className={`relative ${wrapperClass}`}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>

      <Icon
        size={20}
        className="absolute left-4 sm:left-5 top-1/2 -translate-y-1/2 text-[#E38B1A] pointer-events-none"
      />

      <input
        id={id}
        className={`w-full border border-gray-200 focus:outline-none focus:border-[#E38B1A] ${inputClass}`}
        {...rest}
      />
    </div>
  );
}
