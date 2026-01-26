// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract BatteryPassportRegistry {

    struct BatteryPassport {
        address issuer;
        bool exists;
    }

    struct LifecycleEvent {
        uint256 timestamp;
        string ipfsHash;
    }

    mapping(bytes32 => BatteryPassport) public passports;
    mapping(bytes32 => LifecycleEvent[]) private lifecycleEvents;

    event PassportCreated(bytes32 indexed batteryId, address issuer);
    event EventAdded(bytes32 indexed batteryId, string ipfsHash);

    function createPassport(bytes32 batteryId) external {
        require(!passports[batteryId].exists, "Passport already exists");

        passports[batteryId] = BatteryPassport({
            issuer: msg.sender,
            exists: true
        });

        emit PassportCreated(batteryId, msg.sender);
    }

    function addLifecycleEvent(bytes32 batteryId, string calldata ipfsHash) external {
        require(passports[batteryId].exists, "Passport does not exist");

        lifecycleEvents[batteryId].push(
            LifecycleEvent(block.timestamp, ipfsHash)
        );

        emit EventAdded(batteryId, ipfsHash);
    }

    function getEvents(bytes32 batteryId)
        external
        view
        returns (LifecycleEvent[] memory)
    {
        return lifecycleEvents[batteryId];
    }
}
