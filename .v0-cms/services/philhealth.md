---
title: PhilHealth Membership
office: PhilHealth
level: National
category: Health
channels:
  - portal
  - office
keywords:
  - health insurance
  - PMRF
  - PIN
  - member
  - kalusugan
  - Konsulta
description: Find registration guidance for formal and informal economy members.
action: Read PhilHealth membership guidance
source: https://www.philhealth.gov.ph/members/
filipino:
  title: PhilHealth Membership
  office: PhilHealth
  description: Alamin ang gabay sa pagpaparehistro para sa mga miyembro ng formal at informal economy.
  action: Basahin ang gabay sa PhilHealth membership
  scope: Mga napiling paraan ng pagpaparehistro para sa formal at informal economy
  simple:
    - May employer ka? Ibigay sa HR ng iyong employer ang nasagutang PMRF form. Sila ang magpaparehistro sa iyo.
    - Walang employer o may sariling hanapbuhay? Dalhin ang dalawang nasagutang kopya ng PMRF sa PhilHealth office (LHIO) o PhilHealth Express.
    - May PhilHealth number (PIN) ka na? Ibigay lang ito sa bago mong employer.
    - Makakatanggap ka ng Member Data Record at PhilHealth ID card.
    - Kung wala kang employer, magbayad ng kontribusyon gamit ang iyong PhilHealth number.
  phrases:
    - Gusto ko pong magparehistro sa PhilHealth.
    - May PhilHealth number na po ako.
    - Magkano po ang kontribusyon?
  eligibility:
    - Saklaw ng mga hakbang na ito ang formal at informal economy. May ibang proseso ang iba pang kategorya ng miyembro; tingnan ang mga pahina ng PhilHealth.
  requirements:
    - Dalawang nakumpletong kopya ng PhilHealth Member Registration Form (PMRF) ang nakalista ng PhilHealth para sa mga paraang ito.
    - Kung may PhilHealth Identification Number (PIN) ka na at bagong empleyado ka, ibigay ang iyong PIN sa employer.
  steps:
    - 'Formal economy: kung bagong empleyado o kasalukuyang empleyadong walang PIN, isumite ang nakumpletong PMRF sa HR ng employer at hintayin ang Member Data Record at PhilHealth ID card.'
    - 'Informal economy: pumunta sa Local Health Insurance Office o PhilHealth Express, isumite ang nakumpletong PMRF, at hintayin ang Member Data Record at PhilHealth ID card.'
    - Ang mga miyembro ng informal economy ay pinapayuhang magbayad ng kinakailangang premium contribution gamit ang kanilang PhilHealth ID number.
  fees: Nakadepende ang kontribusyon sa kategorya ng miyembro at naaangkop na rate. Kumpirmahin ang kasalukuyang halaga at iskedyul sa PhilHealth.
  guide:
    options:
      - id: "employed"
        title: "May trabaho ako"
        summary: "Ang HR ng employer mo ang magpaparehistro sa iyo (formal economy)."
        requirements:
          - title: "PMRF form"
            detail: "Ang PhilHealth Member Registration Form, napunan na."
            icon: "form"
          - title: "Ang PhilHealth number mo (PIN)"
            detail: "Kung mayroon ka na, ibigay ito sa bago mong employer."
            conditional: true
            icon: "id"
        steps:
          - title: "Punan ang PMRF"
          - title: "Ibigay ito sa HR ng employer mo"
          - title: "Hintayin ang Member Data Record at PhilHealth ID card mo"
      - id: "informal"
        title: "Wala akong employer"
        summary: "Self-employed o impormal na trabaho: ikaw mismo ang magpaparehistro (informal economy)."
        requirements:
          - title: "Dalawang kopya ng PMRF"
            detail: "Ang PhilHealth Member Registration Form, napunan na."
            icon: "form"
        steps:
          - title: "Punan ang dalawang kopya ng PMRF"
          - title: "Isumite sa opisina ng PhilHealth"
            detail: "Sa Local Health Insurance Office (LHIO) o PhilHealth Express."
          - title: "Kunin ang Member Data Record at PhilHealth ID card mo"
          - title: "Magbayad ng kontribusyon"
            detail: "Gamit ang PhilHealth number mo."
scope: Selected formal and informal economy registration routes
checked: '2026-12-07'
verification: verified
simple:
  - Employed? Give your filled-out PMRF form to your employer's HR. They register you.
  - Self-employed or no employer? Bring two filled-out copies of the PMRF to a PhilHealth office (LHIO) or PhilHealth Express.
  - Already have a PhilHealth number (PIN)? Just give it to your new employer.
  - You will get a Member Data Record and a PhilHealth ID card.
  - If you have no employer, pay your contributions using your PhilHealth number.
phrases:
  - I want to register with PhilHealth.
  - I already have a PhilHealth number.
  - How much is the contribution?
eligibility:
  - These steps cover the formal and informal economy routes. Other membership categories have different procedures; check PhilHealth's membership pages.
requirements:
  - PhilHealth lists two completed copies of the PhilHealth Member Registration Form (PMRF) for these registration routes.
  - If you already have a PhilHealth Identification Number (PIN) and are newly hired, report your PIN to your employer.
steps:
  - 'Formal economy: if newly hired or already employed without a PIN, submit the completed PMRF to your employer’s HR department and await your Member Data Record and PhilHealth ID card.'
  - 'Informal economy: visit a Local Health Insurance Office or PhilHealth Express, submit the completed PMRF, and await your Member Data Record and PhilHealth ID card.'
  - Informal economy members are instructed to pay the necessary premium contribution using their PhilHealth ID number.
fees: Contributions depend on membership category and applicable rates. Confirm the current amount and schedule with PhilHealth.
original: 'Fill out two (2) copies of the PhilHealth Member Registration Form (PMRF)'
guide:
  options:
    - id: "employed"
      title: "I am employed"
      summary: "Your employer's HR registers you (formal economy)."
      requirements:
        - title: "PMRF form"
          detail: "The PhilHealth Member Registration Form, filled out."
          icon: "form"
        - title: "Your PhilHealth number (PIN)"
          detail: "If you already have one, give it to your new employer instead."
          conditional: true
          icon: "id"
      steps:
        - title: "Fill out the PMRF"
        - title: "Give it to your employer's HR"
        - title: "Wait for your Member Data Record and PhilHealth ID card"
    - id: "informal"
      title: "I have no employer"
      summary: "Self-employed or informal work: you register yourself (informal economy)."
      requirements:
        - title: "Two copies of the PMRF"
          detail: "The PhilHealth Member Registration Form, filled out."
          icon: "form"
      steps:
        - title: "Fill out two copies of the PMRF"
        - title: "Submit them at a PhilHealth office"
          detail: "A Local Health Insurance Office (LHIO) or PhilHealth Express."
        - title: "Get your Member Data Record and PhilHealth ID card"
        - title: "Pay your contributions"
          detail: "Using your PhilHealth number."
sources:
  - label: PhilHealth formal economy registration
    url: https://www.philhealth.gov.ph/members/formal/registration.php
  - label: PhilHealth informal economy registration
    url: https://www.philhealth.gov.ph/members/informal/registration.php
  - label: PhilHealth membership categories
    url: https://www.philhealth.gov.ph/members/
---
