import Image from 'next/image';
import styles from './ServiceDetail.module.css';
import type { ServiceDetailDto, LocalizedText } from '@/lib/service-detail';
import type { Locale } from '@/context/LanguageContext';

type InvestmentSectionProps = {
    service: ServiceDetailDto;
    language: Locale;
    dir: string;
};

const pickLocale = (language: Locale, value: LocalizedText) => (language === 'ar' ? value.ar : value.en);

export default function InvestmentSection({ service, language, dir }: InvestmentSectionProps) {
    // Get dynamic content from service data
    const heroBadge = pickLocale(language, service.heroBadge) || (language === 'ar' ? 'الاستثمار' : 'Investment');
    const heroTitle = pickLocale(language, service.heroTitle) || (language === 'ar'
        ? 'الاستثمار في تأجير القوارب واليخوت: فرص واعدة في قطاع السياحة البحرية'
        : 'Investment in Boat & Yacht Charter: Promising Opportunities in Marine Tourism');

    // Default fallback image text
    const fallbackImage = language === 'ar' ? 'صورة الخدمة' : 'Service Image';

    // Render HTML content safely
    const renderHtml = (html: string) => {
        if (!html) return null;
        return <span dangerouslySetInnerHTML={{ __html: html }} />;
    };

    // Get section order from service, default to standard order
    const sectionOrder = service.sectionOrder ?? ['benefits', 'advantages', 'extra1', 'extra2'];

    // Get section data
    const benefits = service.benefits || [];
    const advantages = service.advantages || [];
    const advantagesTitle = service.titles?.advantages
        ? pickLocale(language, service.titles.advantages)
        : (language === 'ar' ? 'فرص الاستثمار' : 'Investment Opportunities');

    // Define section renderers
    const sectionRenderers: Record<string, () => React.ReactNode | null> = {
        benefits: () => {
            if (benefits.length === 0) return null;
            return (
                <div className={styles.featurePanel} style={{ marginTop: '0' }}>
                    <div className={styles.featurePanelHeader}>
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>
                            {(service.titles && pickLocale(language, service.titles.benefits)) ||
                                (language === 'ar' ? 'مؤشرات السوق والفرص' : 'Market Indicators & Opportunities')}
                        </h3>
                    </div>
                    <div className={styles.bodyText} style={{ gap: '24px' }}>
                        {benefits.map((benefit, idx) => (
                            <div key={idx}>
                                <strong style={{ color: '#0e8be7', fontSize: '1.2rem', display: 'block', marginBottom: '8px' }}>
                                    {renderHtml(pickLocale(language, benefit.title))}
                                </strong>
                                <p style={{ margin: 0 }}>{renderHtml(pickLocale(language, benefit.description))}</p>
                            </div>
                        ))}
                    </div>
                </div>
            );
        },
        advantages: () => {
            if (advantages.length === 0) return null;
            return (
                <div className={styles.featurePanel} style={{ marginTop: '0' }}>
                    <div className={styles.featurePanelHeader}>
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>
                            {advantagesTitle}
                        </h3>
                    </div>
                    <div className={styles.bodyText} style={{ gap: '24px' }}>
                        {advantages.map((advantage, idx) => {
                            const title = pickLocale(language, advantage.title);
                            return (
                                <div key={idx}>
                                    {title && (
                                        <strong style={{ color: '#0e8be7', fontSize: '1.2rem', display: 'block', marginBottom: '8px' }}>
                                            {renderHtml(title)}
                                        </strong>
                                    )}
                                    <p style={{ margin: 0 }}>{renderHtml(pickLocale(language, advantage.description))}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            );
        },
        extra1: () => {
            if (!service.extra1?.enabled) return null;
            return (
                <div className={styles.featurePanel} style={{ marginTop: '0' }}>
                    <div className={styles.featurePanelHeader}>
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>
                            {pickLocale(language, service.extra1.title)}
                        </h3>
                    </div>
                    <div className={styles.bodyText} style={{ fontSize: '1.1rem', lineHeight: '2' }}>
                        <p>{renderHtml(pickLocale(language, service.extra1.description))}</p>
                    </div>
                </div>
            );
        },
        extra2: () => {
            if (!service.extra2?.enabled) return null;
            return (
                <div className={styles.featurePanel} style={{ marginTop: '0' }}>
                    <div className={styles.featurePanelHeader}>
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>
                            {pickLocale(language, service.extra2.title)}
                        </h3>
                    </div>
                    <div className={styles.bodyText} style={{ fontSize: '1.1rem', lineHeight: '2' }}>
                        <p>{renderHtml(pickLocale(language, service.extra2.description))}</p>
                    </div>
                </div>
            );
        },
    };

    return (
        <section className={`${styles.section} ${styles.imageSection}`} dir={dir}>
            {/* Hero Section with Image */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '48px', alignItems: 'center', marginBottom: '48px' }}>
                {/* Hero Text Content */}
                <div className={styles.sectionHeader} style={{ textAlign: 'left', alignItems: 'flex-start' }}>
                    <p className={styles.sectionBadge}>
                        {renderHtml(heroBadge)}
                    </p>
                    <h2 className={styles.sectionTitle} style={{ textAlign: 'left' }}>
                        {renderHtml(heroTitle)}
                    </h2>
                </div>

                {/* Hero Image */}
                <div className={styles.imageFrame} style={{ paddingBottom: '50%', maxHeight: '300px', width: '100%' }}>
                    {service.mainImage ? (
                        <Image
                            src={service.mainImage}
                            alt={pickLocale(language, service.title)}
                            fill
                            style={{ objectFit: 'cover' }}
                            sizes="(max-width: 768px) 100vw, 500px"
                            priority
                        />
                    ) : (
                        <div className={styles.imagePlaceholder}>{fallbackImage}</div>
                    )}
                </div>
            </div>

            <div style={{ display: 'flex', gap: '48px', flexDirection: 'column' }}>
                {/* Render sections in custom order */}
                {sectionOrder.map((sectionId) => (
                    <div key={sectionId}>
                        {sectionRenderers[sectionId]?.()}
                    </div>
                ))}
            </div>
        </section>
    );
}
