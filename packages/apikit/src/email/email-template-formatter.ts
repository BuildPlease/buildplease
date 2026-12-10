export interface EmailTemplateFormatter {
  /**
   * @description Renders an email template with its data.
   * @param template - Template source.
   * @param data - Values used by the template.
   * @returns The rendered HTML.
   */
  format(template: string, data: object): Promise<string>;
}
