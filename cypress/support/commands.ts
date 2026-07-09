declare namespace Cypress {
  interface Chainable {
    confirmDialog(): Chainable<void>;
  }
}

Cypress.Commands.add("confirmDialog", () => {
  cy.get('[data-testid="confirm-dialog-submit"]').click();
});

export {};
