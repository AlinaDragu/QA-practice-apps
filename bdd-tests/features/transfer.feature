Feature: Money transfers
  As a Meridian client
  I want to transfer my money from my account to another account
  So that I can send money from my account without going to the bank

  Background:
    Given Ana Pop is logged in

  @smoke
  Scenario: Successful transfer between own accounts
    Given account 101 has a balance of 2500 RON
    And account 102 has a balance of 10000 RON
    When she transfers 100 RON from account 101 to account 102
    Then the transfer is accepted with status 201
    And account 101 has a balance of 2400 RON
    And account 102 has a balance of 10100 RON

  @smoke
  Scenario: Successful transfer to another bank
    Given account 101 has a balance of 2500 RON
    When she transfers 100 RON from account 101 to IBAN "RO66BACX0000001234567890"
    Then the transfer is accepted with status 201
    And account 101 has a balance of 2400 RON

  @negative @known-bug @bug-9
  Scenario: Transfer with amount of -23 RON is refused
    Given account 101 has a balance of 2500 RON
    And account 102 has a balance of 10000 RON
    When she transfers -23 RON from account 101 to account 102
    Then the transfer is refused with status 400
    And the error message is "Suma trebuie să fie un număr mai mare decât 0."
    And account 101 has a balance of 2500 RON
    And account 102 has a balance of 10000 RON

  @negative
  Scenario: Transfer exceeding the total balance is refused
    Given account 101 has a balance of 2500 RON
    And account 102 has a balance of 10000 RON
    When she transfers 2500.01 RON from account 101 to account 102
    Then the transfer is refused with status 400
    And the error message is "Fonduri insuficiente."
    And account 101 has a balance of 2500 RON
    And account 102 has a balance of 10000 RON

  
  # IBAN of account 102 with 502 instead of 102, so the check digits are wrong
  @negative
  Scenario: Transfer with invalid IBAN is refused
    Given account 101 has a balance of 2500 RON
    When she transfers 100 RON from account 101 to IBAN "RO28MERI0000000000000502"
    Then the transfer is refused with status 400
    And the error message is "IBAN destinatar invalid."
    And account 101 has a balance of 2500 RON

  @negative
  Scenario: Transfer from another client's account is refused
    Given account 101 has a balance of 2500 RON
    And Ion Ionescu's account 201 has a balance of 1800 RON
    When she transfers 100 RON from account 201 to account 101
    Then the transfer is refused with status 403
    And the error message is "Nu ai acces la acest cont."
    And account 101 has a balance of 2500 RON
    And Ion Ionescu's account 201 has a balance of 1800 RON


  Scenario Outline: Transfer with an amount within the balance is accepted
    Given account 101 has a balance of 2500 RON
    And account 102 has a balance of 10000 RON
    When she transfers <amount> RON from account 101 to account 102
    Then the transfer is accepted with status 201
    And account 101 has a balance of <balance_101> RON
    And account 102 has a balance of <balance_102> RON

    Examples:
      | amount       | balance_101  | balance_102  |
      | 0.01         | 2499.99      | 10000.01     |
      | 2499.99      | 0.01         | 12499.99     |

    @known-bug @bug-10
    Examples:
      | amount  | balance_101 | balance_102 |
      | 2500    | 0           | 12500       |

  @negative
  Scenario Outline: Transfer with an invalid amount is refused
    Given account 101 has a balance of 2500 RON
    And account 102 has a balance of 10000 RON
    When she transfers <amount> RON from account 101 to account 102
    Then the transfer is refused with status 400
    And the error message is "<message>"
    And account 101 has a balance of 2500 RON
    And account 102 has a balance of 10000 RON

    Examples:
      | amount     | message                                        |
      | 2500.01    | Fonduri insuficiente.                          |

    @known-bug @bug-9
    Examples:
      | amount     | message                                        |
      | -23        | Suma trebuie să fie un număr mai mare decât 0. |
      | 0          | Suma trebuie să fie un număr mai mare decât 0. |
    
    @known-bug @bug-11
    Examples:
      | amount     | message                                        | 
      | abc        | Suma trebuie să fie un număr mai mare decât 0. |
