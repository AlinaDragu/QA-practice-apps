Feature: Saved beneficiaries
  As a Meridian client
  I want to see my saved beneficiaries
  So that I can send them money without typing their IBAN every time

  Background:
    Given Ana Pop is logged in

  @smoke
  Scenario: Saved beneficiaries in the list
    When she opens her beneficiaries list
    Then she sees these beneficiaries:
      | nume          | iban                     | alias  |
      | Maria Pop     | RO31BTRL0123456789012345 | Mama   |
      | Popescu Ion   | RO95RNCB0090000123456789 | Chirie |