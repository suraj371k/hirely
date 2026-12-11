const AuthHeader = ({
  heading,
  paragraph,
}: {
  heading: string;
  paragraph?: string;
}) => {
  return (
    <div>
      <h1 className="text-[20px] leading-6 font-semibold tracking-tight text-zinc-950">
        {heading}
      </h1>
      {paragraph ? (
        <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-500">{paragraph}</p>
      ) : null}
    </div>
  );
};

export default AuthHeader;
