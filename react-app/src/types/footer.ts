export interface FooterLinkDto {
  label: string
  href: string
}

export interface FooterColumnDto {
  title: string
  links: FooterLinkDto[]
}

export interface WebFooterResponse {
  newsletterTitle: string
  newsletterHint: string
  emailPlaceholder: string
  columns: FooterColumnDto[]
  copyrightLine: string
}
