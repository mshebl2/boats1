'use client';

import React from 'react';
import styles from './ContactForm.module.css';
import MobileFloatingCard from './MobileFloatingCard';
import { useLanguage } from '@/context/LanguageContext';

export default function ContactForm() {
    const { t } = useLanguage();

    return (
        <section id="contact-section" className={styles.section}>
            {/* Mobile Floating Cards */}
            <MobileFloatingCard section="contact" position="left" />
            <MobileFloatingCard section="contact" position="right" />

            <div className={styles.container}>
                <h2 className={styles.title}>{t('appPage.contact.heading')}</h2>
                <form className={styles.form}>
                    <div className={styles.inputGroup}>
                        <label className={styles.label}>{t('appPage.contact.labels.fullName')}</label>
                        <input type="text" className={styles.input} placeholder={t('appPage.contact.placeholders.name')} />
                    </div>

                    <div className={styles.inputGroup}>
                        <label className={styles.label}>{t('appPage.contact.labels.email')}</label>
                        <input type="email" className={styles.input} placeholder={t('appPage.contact.placeholders.email')} />
                    </div>

                    <div className={styles.inputGroup}>
                        <label className={styles.label}>{t('appPage.contact.labels.phone')}</label>
                        <input type="tel" className={styles.input} placeholder={t('appPage.contact.placeholders.phone')} />
                    </div>

                    <div className={styles.inputGroup}>
                        <label className={styles.label}>{t('appPage.contact.labels.howDidYouHear')}</label>
                        <select className={styles.select}>
                            <option>{t('appPage.contact.options.socialMedia')}</option>
                            <option>{t('appPage.contact.options.searchEngine')}</option>
                            <option>{t('appPage.contact.options.referral')}</option>
                            <option>{t('appPage.contact.options.other')}</option>
                        </select>
                    </div>

                    <div className={styles.inputGroup}>
                        <label className={styles.label}>{t('appPage.contact.labels.message')}</label>
                        <textarea className={styles.textarea} placeholder={t('appPage.contact.placeholders.message')}></textarea>
                    </div>

                    <div className={styles.checkboxGroup}>
                        <input type="checkbox" className={styles.checkbox} id="privacy" />
                        <label htmlFor="privacy" className={styles.checkboxLabel}>
                            {t('appPage.contact.privacyPolicy')}
                        </label>
                    </div>

                    <button type="submit" className={styles.submitButton}>{t('appPage.contact.button.send')}</button>
                </form>
            </div>
        </section>
    );
}
