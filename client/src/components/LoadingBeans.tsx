interface LoadingBeansProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
}

export function LoadingBeans({ size = 'md', text = 'Loading...' }: LoadingBeansProps) {
  const sizeConfig = {
    sm: { container: 'h-16', bean: 'w-1 h-2', count: 3 },
    md: { container: 'h-24', bean: 'w-2 h-3', count: 5 },
    lg: { container: 'h-32', bean: 'w-3 h-4', count: 7 }
  };

  const config = sizeConfig[size];

  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <div className={`relative flex items-center justify-center ${config.container}`}>
        {Array.from({ length: config.count }).map((_, i) => (
          <div
            key={i}
            className={`${config.bean} bg-primary rounded-full animate-bounce mx-1`}
            style={{
              animationDelay: `${i * 0.2}s`,
              animationDuration: '1.2s'
            }}
          />
        ))}
      </div>
      {text && (
        <p className="text-sm text-muted-foreground animate-pulse">
          {text}
        </p>
      )}
    </div>
  );
}