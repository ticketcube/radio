interface SponsorBannerProps {
  bannerSrc: string | null;
  bannerLink: string | null;
}

export function SponsorBanner({ bannerSrc, bannerLink }: SponsorBannerProps) {
  if (!bannerSrc) return null;

  return (
    <div className="mb-8 overflow-hidden rounded-lg">
      {bannerLink ? (
        <a href={bannerLink} target="_blank" rel="noopener noreferrer sponsored">
          <img src={bannerSrc} alt="Sponsor" className="block w-full h-auto" />
        </a>
      ) : (
        <img src={bannerSrc} alt="" className="block w-full h-auto" />
      )}
    </div>
  );
}