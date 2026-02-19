"use client";

import { useCallback, useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import type { ServiceDetailResponse } from '@/lib/service-detail';
import InvestmentSection from './InvestmentSection';
import styles from './ServiceDetail.module.css';

type ServiceDetailClientProps = {
    initialData: ServiceDetailResponse;
    serviceId: string;
};

type FetchState = 'idle' | 'loading' | 'refreshing' | 'error';

const ServiceDetailClient = ({ initialData, serviceId }: ServiceDetailClientProps) => {
    const { language, dir } = useLanguage();
    const [data, setData] = useState<ServiceDetailResponse>(initialData);
    const [fetchState, setFetchState] = useState<FetchState>('idle');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const latestDataRef = useRef<ServiceDetailResponse>(initialData);
    const controllerRef = useRef<AbortController | null>(null);

    useEffect(() => {
        latestDataRef.current = data;
    }, [data]);

    const fetchLatest = useCallback(async () => {
        controllerRef.current?.abort();
        const controller = new AbortController();
        controllerRef.current = controller;

        const hasExistingData = Boolean(latestDataRef.current?.service);
        setFetchState(hasExistingData ? 'refreshing' : 'loading');
        setErrorMessage(null);

        try {
            const response = await fetch(`/api/services/${serviceId}`, {
                cache: 'no-store',
                signal: controller.signal,
            });

            if (!response.ok) {
                throw new Error(`Failed to fetch service detail: ${response.status}`);
            }

            const payload = (await response.json()) as ServiceDetailResponse;
            setData(payload);
            latestDataRef.current = payload;
            setFetchState('idle');
        } catch (error) {
            if (controller.signal.aborted) {
                return;
            }
            console.error(error);
            setFetchState('error');
            setErrorMessage(
                language === 'ar'
                    ? 'تعذر تحديث بيانات الخدمة. حاول مرة أخرى.'
                    : 'Unable to refresh the service detail. Please try again.'
            );
        }
    }, [serviceId, language]);

    useEffect(() => {
        fetchLatest();
        return () => {
            controllerRef.current?.abort();
        };
    }, [fetchLatest]);

    // Scroll to top when component mounts or serviceId changes
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'instant' });
    }, [serviceId]);



    const service = data.service;

    return (
        <div className={styles.page} dir={dir}>
            {(fetchState === 'refreshing' || fetchState === 'error') && (
                <div
                    className={`${styles.statusBanner} ${fetchState === 'error' ? styles.statusBannerError : ''
                        }`}
                    role={fetchState === 'error' ? 'alert' : 'status'}
                    aria-live="polite"
                >
                    <span>
                        {fetchState === 'refreshing'
                            ? language === 'ar'
                                ? 'يتم تحديث البيانات مباشرة...'
                                : 'Refreshing live data...'
                            : errorMessage}
                    </span>
                    {fetchState === 'error' && (
                        <button type="button" onClick={fetchLatest}>
                            {language === 'ar' ? 'إعادة المحاولة' : 'Retry'}
                        </button>
                    )}
                </div>
            )}

            {/* All services use InvestmentSection template */}
            <InvestmentSection service={service} language={language} dir={dir} />

            {/* <RelatedServices ref={relatedRef} services={relatedServices} language={language} dir={dir} /> */}
        </div>
    );
};

export default ServiceDetailClient;

