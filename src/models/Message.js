const { DataTypes, Model } = require("sequelize");

class Message extends Model {}

const initializeMessage = (sequelize) => {
    Message.init(
        {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            sender_id: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            receiver_id: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            post_id: {
                type: DataTypes.INTEGER,
                allowNull: true
            },
            content: {
                type: DataTypes.TEXT,
                allowNull: false
            },
            created_at: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW
            }
        },
        {
            sequelize,
            modelName: "Message",
            tableName: "messages",
            timestamps: false
        }
    );

    return Message;
};

module.exports = {
    Message,
    initializeMessage
};
