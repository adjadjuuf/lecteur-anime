import { SearchIcon } from "@/components/icons";

type AnimeSearchFormProps = {
  initialValue?: string;
  variant?: "compact" | "large";
};

export default function AnimeSearchForm({
  initialValue = "",
  variant = "compact",
}: AnimeSearchFormProps) {
  const isLarge = variant === "large";
  const inputId = `anime-search-${variant}`;

  return (
    <form
      action="/catalogue"
      className={
        isLarge
          ? "flex w-full items-center rounded-full border border-[#f5d6cd]/20 bg-[#fff2e8]/[0.07] p-2 pl-6 text-[#fff2e8] shadow-inner"
          : "order-3 flex w-full items-center rounded-full border border-[#f5d6cd]/20 bg-[#fff2e8]/[0.07] p-1.5 pl-4 text-[#fff2e8] shadow-inner sm:order-none sm:w-auto sm:min-w-64"
      }
      method="get"
      role="search"
    >
      <label className="sr-only" htmlFor={inputId}>
        Rechercher un anime
      </label>
      <input
        autoComplete="off"
        className={`min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#b99a91] focus-visible:ring-0 ${
          isLarge ? "py-3" : "py-2 sm:w-40"
        }`}
        defaultValue={initialValue}
        id={inputId}
        key={`${inputId}:${initialValue}`}
        name="q"
        placeholder="Un titre en tête ?"
        type="search"
      />
      <button
        aria-label="Rechercher dans le catalogue"
        className={`flex shrink-0 items-center justify-center rounded-full bg-[#e9aeb9] text-[#482823] transition hover:bg-[#f4cbd0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4cbd0] ${
          isLarge ? "h-12 w-12" : "h-9 w-9"
        }`}
        type="submit"
      >
        <SearchIcon />
      </button>
    </form>
  );
}
